# messaging/producer

Nơi gửi message vào RabbitMQ (`RabbitTemplate.convertAndSend(...)`).

Ví dụ: `CvScoringRequestProducer.java` — khi HR yêu cầu chấm điểm CV, service gọi producer này để đẩy
job vào queue thay vì gọi FastAPI trực tiếp qua REST, giúp BE không bị block khi AI service xử lý chậm.
