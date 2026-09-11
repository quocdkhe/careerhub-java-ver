# messaging/producer

Where messages are sent into RabbitMQ (`RabbitTemplate.convertAndSend(...)`).

Example: `CvScoringRequestProducer.java` — when an HR user requests CV scoring, the service calls this
producer to push a job into the queue instead of calling FastAPI directly over REST, so the backend isn't
blocked while the AI service processes slowly.
