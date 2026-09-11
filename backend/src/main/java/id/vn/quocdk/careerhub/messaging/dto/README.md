# messaging/dto

Payloads for messages sent/received over RabbitMQ — distinct from `dto/request` and `dto/response`
(which are for the REST API), since the message queue has its own schema and lifecycle that can evolve
independently from the HTTP API.

Examples: `CvScoringRequestMessage.java`, `CvScoringResultMessage.java`.
Keep these DTOs simple (records), serialize as JSON, and version them if the schema changes later (e.g.
add a `version` field to the payload) so one side changing first doesn't break the FastAPI
producer/consumer.
