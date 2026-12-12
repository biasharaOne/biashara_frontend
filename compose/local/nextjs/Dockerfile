# Multi-stage build for development (hot-reload, debugging)

# Build stage: Install dependencies
FROM node:20-slim as base

WORKDIR /app

# Install devel dependencies (git, curl for debugging, etc.)
RUN apt-get update && apt-get install -y \
    curl \
    git \
    dnsutils \
    netcat-traditional \
    && rm -rf /var/lib/apt/lists/*

# Install pnpm
RUN npm install -g pnpm@9.0.0

# Health check dependency
COPY --from=docker:latest /usr/local/bin/docker /usr/local/bin/

# Copy everything for local dev build
COPY . .

# Set up non-root user (security best practice) matching host uid 1000
# node:20-slim already has user 'node' with uid 1000, so we just use it
RUN chown -R node:node /app

# Expose ports (website, merchant-portal, admin-dashboard, pos-pwa)
EXPOSE 3000 3001 3002 3003

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD curl -sf http://localhost:3000 || exit 1

# Set entrypoint for development
COPY --chown=node:node ./compose/local/nextjs/entrypoint /entrypoint
RUN sed -i 's/\r$//g' /entrypoint && chmod +x /entrypoint

COPY --chown=node:node ./compose/local/nextjs/start /start
RUN sed -i 's/\r$//g' /start && chmod +x /start

USER node

RUN pnpm install

ENTRYPOINT ["/entrypoint"]
CMD ["/start"]