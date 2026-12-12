# Biashara One Admin - Unified Developer Workflow
# Comprehensive DevOps task runner

set shell := ["bash", "-c"]
set dotenv-load := true

# Environment variables
project_name := "biashara_frontend"
env := env_var_or_default("ENV", "local")
registry := env_var_or_default("REGISTRY", "ghcr.io/biashara")
version := env_var_or_default("VERSION", "latest")
compose_file := if env == "production" { "compose/docker-compose.yml" } else { "compose/docker-compose.local.yml" }
compose_cmd := "docker compose -p " + project_name + " -f " + compose_file

# Default target
default:
    @just --list

# === BUILD TARGETS ===

# Build Docker images
build *args:
    @echo -e "[BUILD] Building images for {{env}} environment..."
    @{{compose_cmd}} build {{args}}

# Build with no cache
build-clean *args:
    @echo -e "[BUILD] Building images (no-cache) for {{env}} environment..."
    @{{compose_cmd}} build --no-cache {{args}}

# Build and push to registry
build-push *args:
    @echo -e "[BUILD] Building and pushing to {{registry}}..."
    @{{compose_cmd}} build {{args}}
    @echo -e "[PUSH] Pushing image to registry..."
    @docker push {{registry}}/admin:{{version}}

# === DOCKER COMPOSE TARGETS ===

# Initialize the external network if it doesn't exist
setup-network:
    @docker network inspect biashara_backend_default >/dev/null 2>&1 || docker network create biashara_backend_default

# Start containers
up *args: setup-network
    @echo -e "[UP] Starting {{env}} containers..."
    @{{compose_cmd}} up -d --remove-orphans {{args}}
    @echo -e "[SUCCESS] Containers started (run 'just logs' to follow output)"

# Stop containers
down:
    @echo -e "[DOWN] Stopping {{env}} containers..."
    @{{compose_cmd}} down
    @echo -e "[SUCCESS] Containers stopped"

# Restart all services
restart: down up

# Stop and remove volumes
prune *args:
    @echo -e "[PRUNE] Destroying containers and volumes for {{env}}..."
    @{{compose_cmd}} down -v {{args}}
    @echo -e "[SUCCESS] Pruned"

# View logs
logs *args:
    @{{compose_cmd}} logs -f {{if args == "" { "nextjs" } else { args }}}

# Shell into container
shell service="nextjs" *args:
    @{{compose_cmd}} exec {{service}} bash {{args}}

# === DEVELOPMENT TOOLS ===

# Local development server (shortcut)
dev:
    @echo -e "[DEV] Starting local Turborepo development environment..."
    pnpm run dev

# Clear stale Next.js .next caches before running local dev
clean-next:
    @echo -e "[CLEAN] Removing apps/*/.next caches..."
    rm -rf apps/*/.next

# Run a specific app locally (e.g., just dev-app merchant-portal)
dev-app app:
    @echo -e "[DEV] Starting local development for @biashara/{{app}}..."
    pnpm turbo run dev --filter=@biashara/{{app}}

# Add a Shadcn UI component to the ui package
add-ui component:
    @echo -e "[UI] Adding component {{component}} to @biashara/ui..."
    cd packages/ui && pnpm dlx shadcn-ui@latest add {{component}} -y

# Run linting
lint:
    pnpm run lint

# Run type checking
typecheck:
    npx tsc --noEmit

# Run all quality checks
ci: lint typecheck
    @echo -e "[SUCCESS] All CI checks passed"

# === MONITORING ===

# Check health
health:
    @echo -e "[HEALTH] Container status:"
    @{{compose_cmd}} ps --format "table {{`{{.Service}}`}}\t{{`{{.Status}}`}}"

# View stats
stats:
    @docker stats --no-stream biashara_admin_local_nextjs

# === CLEANUP ===

# Clean Docker artifacts
clean:
    @echo -e "[CLEAN] Cleaning Docker system..."
    @docker system prune -f
    @docker volume prune -f

# Deep clean
clean-deep:
    @echo -e "[CLEAN-DEEP] Performing deep cleanup..."
    @docker system prune -a -f --volumes

# === INFO ===

# Show environment info
info:
    @echo -e "=== Biashara One Admin Workflow ==="
    @echo "Environment:  {{env}}"
    @echo "Compose File: {{compose_file}}"
    @echo "Registry:     {{registry}}"
    @echo "Version:      {{version}}"
    @echo ""
    @just --list
