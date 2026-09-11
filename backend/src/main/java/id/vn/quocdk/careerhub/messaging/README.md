# messaging

Giao tiếp bất đồng bộ với AI microservice (FastAPI) qua RabbitMQ — thay cho việc gọi REST đồng bộ.

- `producer/` — BE gửi message (ví dụ: yêu cầu chấm điểm CV) vào queue.
- `consumer/` — BE lắng nghe (`@RabbitListener`) message trả về từ FastAPI (ví dụ: kết quả 5D scoring).
- `dto/` — message payload dùng chung giữa producer/consumer, **phải khớp schema** với phía FastAPI
  (JSON, xem thêm `AI_Service_API.md` ở repo FastAPI).

Cấu hình Exchange/Queue/Binding đặt ở `config/RabbitMQConfig.java`, không khai báo rải rác trong
producer/consumer.
