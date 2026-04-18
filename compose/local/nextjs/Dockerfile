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

# Health check dependency
COPY --from=docker:latest /usr/local/bin/docker /usr/local/bin/

# Copy package manifests only (leverage layer caching)
COPY package*.json ./

# Install dependencies
RUN npm install --prefer-offline --no-audit

# Copy source code
COPY . .

# Set up non-root user (security best practice)
RUN useradd -m -u 1001 nextjs && chown -R nextjs:nextjs /app
# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3000/_next/static/development || exit 1

# Set entrypoint for development
COPY --chown=nextjs:nextjs ./compose/local/nextjs/entrypoint /entrypoint
RUN sed -i 's/\r$//g' /entrypoint && chmod +x /entrypoint

COPY --chown=nextjs:nextjs ./compose/local/nextjs/start /start
RUN sed -i 's/\r$//g' /start && chmod +x /start

USER nextjs

ENTRYPOINT ["/entrypoint"]
CMD ["/start"]