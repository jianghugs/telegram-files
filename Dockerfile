# syntax=docker/dockerfile:1.7

# Builds web and api from source; no registry pulls.
# Runtime keeps the full JDK (no jlink) for simplicity.

FROM node:22-bookworm-slim AS web-builder
WORKDIR /build/web
ENV NEXT_TELEMETRY_DISABLED=1 \
    SKIP_ENV_VALIDATION=1 \
    NODE_ENV=production \
    NEXT_PUBLIC_API_URL=/api \
    NEXT_PUBLIC_WS_URL=/ws
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM eclipse-temurin:25-jdk AS api-builder
RUN apt-get update && apt-get install -y --no-install-recommends git && rm -rf /var/lib/apt/lists/*
WORKDIR /build
COPY VERSION ./VERSION
COPY api/ ./api/
WORKDIR /build/api
RUN ./gradlew shadowJar --no-daemon -x test

FROM eclipse-temurin:25-jdk-alpine-3.24 AS runtime
WORKDIR /app

ARG TARGETARCH

ENV LANG=C.UTF-8 \
    NGINX_PORT=80

RUN --mount=type=cache,target=/var/cache/apk \
    addgroup -S tf && \
    adduser -S -G tf tf && \
    apk add --update-cache nginx wget curl unzip tini su-exec gettext openssl3 libstdc++ gcompat libc6-compat && \
    rm -rf /tmp/* /var/tmp/* && \
    touch /run/nginx.pid && \
    chown -R tf:tf /app /etc/nginx /var/lib/nginx /var/log/nginx /run/nginx.pid && \
    printf '#!/bin/sh\njava -Djava.library.path=/app/tdlib -cp /app/api.jar telegram.files.Maintain "$@"\n' > /usr/bin/tfm && \
    chmod +x /usr/bin/tfm

COPY --from=api-builder --chown=tf:tf /build/api/build/libs/telegram-files.jar /app/api.jar
COPY --from=web-builder --chown=tf:tf /build/web/out/ /app/web/
COPY --chown=tf:tf ./tdlib/linux_$TARGETARCH /app/tdlib
COPY --chown=tf:tf ./entrypoint.sh .
COPY --chown=tf:tf ./nginx.conf.template /etc/nginx/nginx.conf.template

EXPOSE $NGINX_PORT

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["/bin/sh", "./entrypoint.sh"]
