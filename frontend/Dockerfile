# syntax=docker/dockerfile:1

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Unprivileged variant of the official nginx image: runs as uid 101, not root,
# so it passes runAsNonRoot / Pod Security "restricted" in Kubernetes.
# A non-root user cannot bind ports below 1024, hence 8080.
FROM nginxinc/nginx-unprivileged:1.28-alpine AS runtime
# PORT is overridden by the platform (Railway injects it); BACKEND_URL points at the API.
ENV PORT=8080 \
    BACKEND_URL=http://backend:3000
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --chmod=755 nginx/15-resolver.envsh /docker-entrypoint.d/15-resolver.envsh
COPY --from=build /app/dist /usr/share/nginx/html
# Numeric user, so Kubernetes can verify runAsNonRoot.
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/healthz" || exit 1
