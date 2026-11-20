# Multi-stage, edge-optimized Dockerfile for @biashara/pos-pwa (Next.js Standalone Runner)
# Optimized for Raspberry Pi 4 (linux/arm64) and standard servers (linux/amd64)

# 1. Base Node environment
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

# 2. Dependency resolution stage
FROM base AS deps
WORKDIR /app

# Copy root monorepo workspace configurations
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./

# Copy package manifests across workspace
COPY apps/pos-pwa/package.json ./apps/pos-pwa/
COPY packages/ui/package.json ./packages/ui/
COPY packages/config-tailwind/package.json ./packages/config-tailwind/
COPY packages/config-eslint/package.json ./packages/config-eslint/
COPY packages/config-typescript/package.json ./packages/config-typescript/

# Install workspace dependencies with strict lockfile
RUN pnpm install --frozen-lockfile

# 3. Build stage
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/pos-pwa/node_modules ./apps/pos-pwa/node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Compile standalone pos-pwa bundle
RUN pnpm --filter @biashara/pos-pwa build

# 4. Minimal runtime stage (Targeting ~40-60MB RAM footprint on Edge Appliance)
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Create unprivileged runner user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy standalone build artifacts
COPY --from=builder /app/apps/pos-pwa/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/apps/pos-pwa/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/pos-pwa/.next/static ./apps/pos-pwa/.next/static

USER nextjs

EXPOSE 3000

# Next.js standalone runner server entrypoint
CMD ["node", "apps/pos-pwa/server.js"]
