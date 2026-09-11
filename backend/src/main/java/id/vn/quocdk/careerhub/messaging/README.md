# messaging

Asynchronous communication with the AI microservice (FastAPI) via RabbitMQ — replaces synchronous REST
calls.

- `producer/` — the backend sends messages (e.g. a request to score a CV) into a queue.
- `consumer/` — the backend listens (`@RabbitListener`) for messages coming back from FastAPI (e.g. the
  5D scoring result).
- `dto/` — message payloads shared between producer/consumer, **must match the schema** on the FastAPI
  side (JSON, see also `AI_Service_API.md` in the FastAPI repo).

Exchange/Queue/Binding configuration lives in `config/RabbitMQConfig.java`, not scattered across
producers/consumers.
