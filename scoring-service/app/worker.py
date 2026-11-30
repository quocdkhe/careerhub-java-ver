"""RabbitMQ consumer for Java CV/JD parse and application scoring commands.

The worker owns the Python side of the durable command/result flow: it declares queues,
processes commands, publishes results, retries transient failures, and dead-letters exhausted work.
"""

from __future__ import annotations

import asyncio
import json
import logging
from typing import Any

import aio_pika
from aio_pika import DeliveryMode, ExchangeType, Message
from aio_pika.abc import AbstractIncomingMessage
from fastapi.encoders import jsonable_encoder

from app.config import settings
from app.api.score import ScoreRequest, score_endpoint
from app.services.parse_workflows import parse_cv_urls, parse_jd_content

COMMAND_EXCHANGE = "careerhub.ai.commands"
RESULT_EXCHANGE = "careerhub.ai.results"
CV_ROUTING_KEY = "cv.parse"
JD_ROUTING_KEY = "jd.parse"
SCORE_ROUTING_KEY = "application.score"
CV_QUEUE = "careerhub.ai.cv.parse"
JD_QUEUE = "careerhub.ai.jd.parse"
SCORE_QUEUE = "careerhub.ai.application.score"
CV_RETRY_QUEUE = "careerhub.ai.cv.retry"
JD_RETRY_QUEUE = "careerhub.ai.jd.retry"
SCORE_RETRY_QUEUE = "careerhub.ai.application.score.retry"
CV_DLQ = "careerhub.ai.cv.dlq"
JD_DLQ = "careerhub.ai.jd.dlq"
SCORE_DLQ = "careerhub.ai.application.score.dlq"
MAX_RETRIES = 3
RETRY_DELAY_MS = 3000


def _json_bytes(payload: dict[str, Any]) -> bytes:
    """Serialize a message payload to compact UTF-8 JSON after normalizing model values."""
    return json.dumps(jsonable_encoder(payload), ensure_ascii=False, separators=(",", ":")).encode("utf-8")


async def _publish_result(exchange, routing_key: str, payload: dict[str, Any]) -> None:
    """Publish one persistent task result and require RabbitMQ to route it to a bound queue."""
    task_id = payload.get("task_id", "unknown")
    print(
        f"[rabbit-worker] publishing result task_id={task_id} route={routing_key} "
        f"status={payload.get('status', 'unknown')}",
        flush=True,
    )
    await exchange.publish(
        Message(
            body=_json_bytes(payload),
            content_type="application/json",
            delivery_mode=DeliveryMode.PERSISTENT,
            message_id=str(payload.get("task_id", "")),
        ),
        routing_key=routing_key,
        mandatory=True,
    )
    print(f"[rabbit-worker] result published task_id={task_id} route={routing_key}", flush=True)


async def _process_cv(payload: dict[str, Any]) -> dict[str, Any]:
    """Run the shared CV parse workflow for a command and shape its result message."""
    task_id = payload["task_id"]
    resume_id = payload["resume_id"]
    cv_url = payload["file_url"]
    print(f"[rabbit-worker] starting CV task_id={task_id} resume_id={resume_id}", flush=True)
    results = await parse_cv_urls([cv_url])
    result = results[0]
    error = result.get("error")
    parsed_cv = result.get("parsed_cv")
    status = "SUCCEEDED" if parsed_cv is not None and error is None else "FAILED"
    return {
        "schema_version": 1,
        "task_id": task_id,
        "resume_id": resume_id,
        "status": status,
        "cv_raw_text": result.get("cv_raw_text"),
        "parsed_cv": result.get("parsed_cv"),
        "cv_embedding": result.get("cv_embedding"),
        "error": error,
    }


async def _process_jd(payload: dict[str, Any]) -> dict[str, Any]:
    """Run the shared JD parse workflow for a command and shape its result message."""
    task_id = payload["task_id"]
    job_id = payload["job_id"]
    print(f"[rabbit-worker] starting JD task_id={task_id} job_id={job_id}", flush=True)
    result = await parse_jd_content(payload["jd_text"])
    parsed_jd = result.get("parsed_jd")
    error = result.get("error")
    status = "FAILED" if parsed_jd is None else ("PARTIAL" if error else "SUCCEEDED")
    return {
        "schema_version": 1,
        "task_id": task_id,
        "job_id": job_id,
        "status": status,
        "parsed_jd": parsed_jd,
        "jd_embedding": result.get("jd_embedding"),
        "error": error,
    }


async def _process_score(payload: dict[str, Any]) -> dict[str, Any]:
    """Validate and score an application command using the same endpoint logic as HTTP scoring."""
    task_id = payload["task_id"]
    application_id = payload["application_id"]
    print(f"[rabbit-worker] starting score task_id={task_id} application_id={application_id}", flush=True)
    score = await score_endpoint(ScoreRequest.model_validate(payload))
    return {
        "schema_version": 1,
        "task_id": task_id,
        "application_id": application_id,
        "status": "SUCCEEDED",
        "final_score": score.final_score,
        "score_details": score,
    }


async def _retry_or_dead_letter(message: AbstractIncomingMessage, retry_exchange, dlq_exchange, task_type: str) -> None:
    """Republish a failed command for delayed retry or route it to the task's dead-letter queue."""
    headers = dict(message.headers or {})
    attempts = int(headers.get("x-retry-count", 0))
    if attempts < MAX_RETRIES:
        retry_routing_key = f"{task_type}.retry"
        retry_message = Message(
            body=message.body,
            headers={**headers, "x-retry-count": attempts + 1},
            content_type="application/json",
            delivery_mode=DeliveryMode.PERSISTENT,
            message_id=message.message_id,
        )
        await retry_exchange.publish(retry_message, routing_key=retry_routing_key, mandatory=True)
        await message.ack()
        logging.warning("Scheduled RabbitMQ retry %s/%s for %s task", attempts + 1, MAX_RETRIES, task_type)
        return

    dlq_routing_key = f"{task_type}.dlq"
    await dlq_exchange.publish(
        Message(
            body=message.body,
            headers={**headers, "x-retry-count": attempts},
            content_type="application/json",
            delivery_mode=DeliveryMode.PERSISTENT,
            message_id=message.message_id,
        ),
        routing_key=dlq_routing_key,
        mandatory=True,
    )
    await message.ack()
    logging.error("Moved exhausted %s task to its dead-letter queue", task_type)


def _make_handler(task_type: str, result_exchange, retry_exchange, dlq_exchange):
    """Build the async consumer callback that processes, acknowledges, or retries one task type."""
    async def handle(message: AbstractIncomingMessage) -> None:
        """Process one delivery, publish its result before ack, and retry unexpected failures."""
        print(
            f"[rabbit-worker] received command type={task_type} "
            f"message_id={message.message_id or 'unknown'}",
            flush=True,
        )
        try:
            payload = json.loads(message.body)
            print(
                f"[rabbit-worker] decoded command type={task_type} "
                f"task_id={payload.get('task_id', 'missing')}",
                flush=True,
            )
            if task_type == "cv":
                result = await _process_cv(payload)
                result_routing_key = "cv.result"
            elif task_type == "jd":
                result = await _process_jd(payload)
                result_routing_key = "jd.result"
            else:
                result = await _process_score(payload)
                result_routing_key = "application.score.result"
            await _publish_result(result_exchange, result_routing_key, result)
            await message.ack()
            logging.info("Completed %s task %s with status %s", task_type, result.get("task_id"), result["status"])
        except Exception:
            logging.exception("Python worker failed to process %s task", task_type)
            try:
                await _retry_or_dead_letter(message, retry_exchange, dlq_exchange, task_type)
            except Exception:
                logging.exception("Failed to publish retry/dead-letter for %s task; requeuing original", task_type)
                await message.nack(requeue=True)

    return handle


async def serve() -> None:
    """Connect to RabbitMQ, declare the durable task topology, and consume all AI command queues."""
    connection = await aio_pika.connect_robust(
        host=settings.rabbitmq_host,
        port=settings.rabbitmq_port,
        login=settings.rabbitmq_user,
        password=settings.rabbitmq_password,
        virtualhost="/",
    )
    async with connection:
        channel = await connection.channel(publisher_confirms=True)
        await channel.set_qos(prefetch_count=settings.rabbitmq_prefetch)

        commands = await channel.declare_exchange(COMMAND_EXCHANGE, ExchangeType.DIRECT, durable=True)
        retries = await channel.declare_exchange("careerhub.ai.retries", ExchangeType.DIRECT, durable=True)
        dead_letters = await channel.declare_exchange("careerhub.ai.dlx", ExchangeType.DIRECT, durable=True)
        results = await channel.declare_exchange(RESULT_EXCHANGE, ExchangeType.DIRECT, durable=True)

        queues = {}
        task_queues = (
            ("cv", CV_ROUTING_KEY, CV_QUEUE, CV_RETRY_QUEUE, CV_DLQ),
            ("jd", JD_ROUTING_KEY, JD_QUEUE, JD_RETRY_QUEUE, JD_DLQ),
            ("score", SCORE_ROUTING_KEY, SCORE_QUEUE, SCORE_RETRY_QUEUE, SCORE_DLQ),
        )
        for task_type, routing_key, queue_name, retry_queue_name, dlq_name in task_queues:
            main_queue = await channel.declare_queue(queue_name, durable=True)
            await main_queue.bind(commands, routing_key=routing_key)
            retry_queue = await channel.declare_queue(
                retry_queue_name,
                durable=True,
                arguments={
                    "x-message-ttl": RETRY_DELAY_MS,
                    "x-dead-letter-exchange": COMMAND_EXCHANGE,
                    "x-dead-letter-routing-key": routing_key,
                },
            )
            await retry_queue.bind(retries, routing_key=f"{task_type}.retry")
            dlq = await channel.declare_queue(dlq_name, durable=True)
            await dlq.bind(dead_letters, routing_key=f"{task_type}.dlq")
            queues[task_type] = main_queue

        await queues["cv"].consume(_make_handler("cv", results, retries, dead_letters))
        await queues["jd"].consume(_make_handler("jd", results, retries, dead_letters))
        await queues["score"].consume(_make_handler("score", results, retries, dead_letters))
        logging.info("Python RabbitMQ worker listening on %s, %s, and %s", CV_QUEUE, JD_QUEUE, SCORE_QUEUE)
        await asyncio.Future()


def main() -> None:
    """Configure worker logging and run its asynchronous RabbitMQ service loop."""
    logging.basicConfig(level=getattr(logging, settings.log_level.upper(), logging.INFO))
    asyncio.run(serve())


if __name__ == "__main__":
    main()
