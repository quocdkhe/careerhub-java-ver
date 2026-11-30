# RabbitMQ sequence: Java commands and Python parse worker

Java and Python run natively on the host during development. Docker Compose runs RabbitMQ and PostgreSQL. Java publishes parse commands through a transactional outbox; Python consumes commands, parses CV/JD, and publishes results. Java consumes results and updates PostgreSQL. Java does not call Python's HTTP API for these workflows. FastAPI remains available for Swagger and manual use.

## CV parsing

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    participant API as Spring Boot API :8080
    participant DB as PostgreSQL / pgvector
    participant Outbox as rabbit_outbox
    participant Dispatcher as Java outbox dispatcher
    participant Broker as RabbitMQ
    participant Worker as Python worker
    participant Storage as S3 / R2
    participant Parser as Python parse workflow
    participant Results as Java result consumer
    Candidate->>API: POST /api/candidate/resumes (multipart file)
    API->>Storage: Upload CV
    API->>DB: Save resume and insert cv.parse outbox command in same transaction
    DB-->>API: Commit resume and outbox row
    API-->>Candidate: Return resume response
    Dispatcher->>Outbox: Poll unpublished commands
    Dispatcher->>Broker: Publish persistent JSON to careerhub.ai.commands / cv.parse
    Broker->>Worker: Deliver careerhub.ai.cv.parse
    Worker->>Storage: GET file_url
    Storage-->>Worker: CV bytes
    Worker->>Parser: Extract text, parse CV, generate embedding
    Parser-->>Worker: cv_raw_text, parsed_cv, cv_embedding
    Worker->>Broker: Publish cv.result to careerhub.ai.results
    Worker->>Broker: ACK command
    Broker->>Results: Deliver careerhub.java.cv.results
    Results->>DB: Update resumes parse fields
    Results->>Broker: ACK result
```

## JD parsing

```mermaid
sequenceDiagram
    autonumber
    actor HR
    participant API as Spring Boot API :8080
    participant DB as PostgreSQL / pgvector
    participant Outbox as rabbit_outbox
    participant Dispatcher as Java outbox dispatcher
    participant Broker as RabbitMQ
    participant Worker as Python worker
    participant Parser as Python parse workflow
    participant Results as Java result consumer
    alt Create job
        HR->>API: POST /api/hr/jobs
        API->>DB: Save job and insert jd.parse outbox command in same transaction
    else Update job
        HR->>API: PUT /api/hr/jobs/{uid}
        API->>DB: Save updated job and insert command with latest JD text
    end
    DB-->>API: Commit job and outbox row
    API-->>HR: Return without waiting for parsing
    Dispatcher->>Outbox: Poll unpublished commands
    Dispatcher->>Broker: Publish persistent JSON to careerhub.ai.commands / jd.parse
    Broker->>Worker: Deliver careerhub.ai.jd.parse
    Worker->>Parser: Parse jd_text and generate embedding
    Parser-->>Worker: parsed_jd, jd_embedding, optional error
    Worker->>Broker: Publish jd.result to careerhub.ai.results
    Worker->>Broker: ACK command
    Broker->>Results: Deliver careerhub.java.jd.results
    Results->>DB: Overwrite jobs.parsed_jd and jobs.jd_embedding
    Results->>Broker: ACK result
```

Each completed JD parse overwrites the stored parsed content and embedding, as requested. No version guard is applied, so results can be persisted in completion order if multiple parses overlap.

## Application scoring

After an application is saved, Java's scheduled coordinator checks for applications whose CV and JD
both have parsed JSON and embeddings. Ready applications are locked, marked as queued, and written to
the outbox with the scoring inputs and optional job weights. Python calls the same scoring function
as `POST /ai/score`, then Java stores `final_score`, the full response JSON, and `scored_at`. No
realtime notification is sent.

| Flow | Exchange / routing key | Queue | Result persistence |
| --- | --- | --- | --- |
| Java → Python score | `careerhub.ai.commands` / `application.score` | `careerhub.ai.application.score` | `applications.match_score`, `score_details`, `scored_at` |
| Python → Java score | `careerhub.ai.results` / `application.score.result` | `careerhub.java.application.score.results` | Same application row |

## Queue contracts

| Flow | Exchange / routing key | Queue | Payload summary |
| --- | --- | --- | --- |
| Java → Python CV | `careerhub.ai.commands` / `cv.parse` | `careerhub.ai.cv.parse` | `task_id`, `resume_id`, `file_url` |
| Java → Python JD | `careerhub.ai.commands` / `jd.parse` | `careerhub.ai.jd.parse` | `task_id`, `job_id`, `jd_text` |
| Python → Java CV | `careerhub.ai.results` / `cv.result` | `careerhub.java.cv.results` | IDs, `status`, `cv_raw_text`, `parsed_cv`, `cv_embedding`, `error` |
| Python → Java JD | `careerhub.ai.results` / `jd.result` | `careerhub.java.jd.results` | IDs, `status`, `parsed_jd`, `jd_embedding`, `error` |

Commands are written to `rabbit_outbox` in the same database transaction as their resume/job. Java declares the durable command queues and bindings at startup, so a command can wait in RabbitMQ while the Python worker is offline. The Python worker declares the same queues and bindings when it connects. The scheduled dispatcher publishes persistent messages with publisher confirms, then marks rows published. Broker failures are retried with backoff. A crash after publish and before marking can duplicate a command, so delivery is at least once; applying the same parse result more than once is safe.

Run the native Python processes from `scoring-service`:

```bash
uvicorn app.main:app --reload --port 8000
python -m app.worker
```

Python downloads CVs from S3/R2 and invokes configured LLM/embedding providers. It does not call Java or PostgreSQL.

## Retry and failure behavior

- Python retries command processing three times using durable TTL retry queues, then routes exhausted commands to `careerhub.ai.cv.dlq` or `careerhub.ai.jd.dlq`.
- Python publishes a result before acknowledging a successfully processed command, including a structured failed CV result.
- Java retries result handling three times, then dead-letters to `careerhub.java.cv.results.dlq` or `careerhub.java.jd.results.dlq`.
- Partial JD results are saved. A missing embedding overwrites `jd_embedding` with null.
- DLQs are durable for inspection/recovery; there is no automatic replayer.
- CV parsing does not send a client notification.

## Local addresses

- RabbitMQ AMQP: `127.0.0.1:5672`
- Management UI: `http://localhost:15672` (`careerhub` / `careerhub-dev`)
- Spring Boot: `http://localhost:8080`
- FastAPI and Swagger: `http://127.0.0.1:8000/docs`

## Code references

- `docker-compose.yml` — RabbitMQ container
- `src/main/resources/application.properties` — Java RabbitMQ/outbox settings
- `src/main/resources/db/migration/V7__rabbit_outbox.sql` — transactional outbox
- `src/main/java/id/vn/quocdk/careerhub/messaging/AiCommandOutboxDispatcher.java` — Java publisher
- `src/main/java/id/vn/quocdk/careerhub/messaging/CvParseResultConsumer.java` and `JdParseResultConsumer.java` — result persistence
- `../scoring-service/app/worker.py` — Python RabbitMQ worker
- `../scoring-service/app/services/parse_workflows.py` — shared Python parsing
