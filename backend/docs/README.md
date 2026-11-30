# docs

## RABBITMQ_FLOW.md

Current RabbitMQ architecture and CV/JD parsing message flows for local development.

## dotnet-openapi-spec.json

A snapshot of the **old .NET backend's** full OpenAPI/Swagger spec
(`JobHunterCapstoneProject/backend`, `JobHunter.WebAPI`), exported on 2026-09-11.

It is the source of truth for what the frontend currently expects: every endpoint route, HTTP
method, request/response shape, and status code the .NET API exposes today (88 paths, 168
schemas). Use it while porting a controller/DTO to Java to make sure the Spring endpoint matches
route-for-route and field-for-field — no drift between the two backends while both exist.

### How it was generated

The .NET app already wires up Swashbuckle (`AddSwaggerGen()` / `UseSwagger()` in `Program.cs`), so
the spec is just the app's own `/swagger/v1/swagger.json` response, pretty-printed:

```bash
cd JobHunterCapstoneProject/backend
dotnet build JobHunter.WebAPI/JobHunter.WebAPI.csproj -c Release

# Requires the local "jobhunter" Postgres DB (see JobHunter.WebAPI/appsettings.json
# ConnectionStrings:DefaultConnection) - the app runs EF Core migrations on startup.
ASPNETCORE_ENVIRONMENT=Development ASPNETCORE_URLS=http://localhost:5299 \
  dotnet JobHunter.WebAPI/bin/Release/net10.0/JobHunter.WebAPI.dll &

curl -s http://localhost:5299/swagger/v1/swagger.json | python3 -m json.tool \
  > careerhub-java-version/backend/docs/dotnet-openapi-spec.json

kill %1
```

### Re-exporting (avoiding drift)

The .NET backend is still the reference implementation until every controller is ported. If it
changes (new endpoint, changed DTO, etc.) before the migration is complete, re-run the steps above
and overwrite this file so the Java side keeps porting against the current contract, not a stale
one.
