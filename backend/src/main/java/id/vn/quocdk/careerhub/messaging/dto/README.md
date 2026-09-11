# messaging/dto

Payload của message gửi/nhận qua RabbitMQ — khác với `dto/request` và `dto/response` (vốn dành cho REST
API), vì message queue có schema và vòng đời riêng, có thể thay đổi độc lập với API HTTP.

Ví dụ: `CvScoringRequestMessage.java`, `CvScoringResultMessage.java`.
Nên giữ các DTO này đơn giản (record), serialize bằng JSON, và version hóa nếu schema thay đổi về sau
(ví dụ thêm field `version` trong payload) để không phá vỡ consumer/producer phía FastAPI khi một bên
đổi trước.
