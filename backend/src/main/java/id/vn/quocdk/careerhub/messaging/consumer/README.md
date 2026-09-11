# messaging/consumer

Where messages are consumed from RabbitMQ (`@RabbitListener(queues = "...")`).

Example: `CvScoringResultConsumer.java` — receives the 5D scoring result FastAPI returns via the queue,
saves it to the DB (through service/repository), then pushes a real-time notification to HR over
WebSocket.

Uses manual ack (`spring.rabbitmq.listener.simple.acknowledge-mode=manual`) to avoid losing messages on
partial failure — remember to call `channel.basicAck(...)` / `basicNack(...)` explicitly.
