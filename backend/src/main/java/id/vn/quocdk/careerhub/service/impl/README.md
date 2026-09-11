# service/impl

Implementation (`@Service`) của các interface khai báo ở `service/`.

Quy ước đặt tên: `<Interface>Impl.java`, ví dụ `JobServiceImpl.java` implement `JobService.java`.
Tách interface/impl để dễ mock khi viết unit test (JUnit + Mockito) và giữ dependency hướng vào abstraction.
