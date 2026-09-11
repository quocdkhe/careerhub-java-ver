# messaging/consumer

Nơi lắng nghe message từ RabbitMQ (`@RabbitListener(queues = "...")`).

Ví dụ: `CvScoringResultConsumer.java` — nhận kết quả chấm điểm 5D mà FastAPI trả về qua queue, lưu vào
DB (qua service/repository) rồi bắn thông báo real-time cho HR qua WebSocket.

Dùng manual ack (`spring.rabbitmq.listener.simple.acknowledge-mode=manual`) để tránh mất message khi xử
lý lỗi giữa chừng — nhớ `channel.basicAck(...)` / `basicNack(...)` tường minh.
