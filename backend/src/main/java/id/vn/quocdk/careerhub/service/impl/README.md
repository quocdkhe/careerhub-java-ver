# service/impl

Implementations (`@Service`) of the interfaces declared in `service/`.

Naming convention: `<Interface>Impl.java`, e.g. `JobServiceImpl.java` implements `JobService.java`.
Separating interface/impl makes it easy to mock in unit tests (JUnit + Mockito) and keeps dependencies
pointed at abstractions.
