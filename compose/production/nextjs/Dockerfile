# Multi-stage, optimized for production (minimal image, best performance)
# Reference: https://github.com/vercel/next.js/blob/canary/examples/with-docker/Dockerfile

# Stage 1: Dependencies
FROM node:20-slim AS deps
WORKDIR /app
COPY package*.json ./
# Install dependencies including devDependencies (needed for build)
RUN npm ci --prefer-offline --no-audit

# Stage 2: Builder
FROM node:20-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Set environment variables for build
ENV NEXT_TELEMETRY_DISABLED 1
ENV NODE_ENV production

# Build Next.js
RUN npm run build

# Stage 3: Runner
FROM node:20-slim AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Performance & Security
RUN useradd -m -u 1001 nextjs && chown -R nextjs:nextjs /app
# Automatically leverage output: 'standalone'
COPY --from=builder --chown=nextjs:nextjs /app/public ./public
COPY --from=builder --chown=nextjs:nextjs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nextjs /app/.next/static ./.next/static

# Expose port
EXPOSE 3000
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3000/api/health || exit 1

# Copy entrypoint and start scripts from builder or root
COPY --chown=nextjs:nextjs ./compose/production/nextjs/entrypoint /entrypoint
COPY --chown=nextjs:nextjs ./compose/production/nextjs/start /start
RUN sed -i 's/\r$//g' /entrypoint /start && chmod +x /entrypoint /start

USER nextjs

ENTRYPOINT ["/entrypoint"]
CMD ["/start"]