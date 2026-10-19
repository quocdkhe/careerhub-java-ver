# Image mc cua Chainguard khong co shell -> copy binary vao alpine de chay script khoi tao.
FROM cgr.dev/chainguard/minio-client:latest AS mc

FROM alpine:3.20
COPY --from=mc /usr/bin/mc /usr/local/bin/mc
