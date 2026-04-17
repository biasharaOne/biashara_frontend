# Boutika Admin - Developer Workflow

# Run from the project root
env := "local"
compose_file := "docker-compose.local.yml"

# Default: List all commands
default:
    @just --list

# Build the docker containers
build:
    docker compose -f {{compose_file}} build

# Start the development server in Docker
up:
    docker compose -f {{compose_file}} up -d

# Stop development containers
down:
    docker compose -f {{compose_file}} down

# View logs
logs:
    docker compose -f {{compose_file}} logs -f

# Run linting
lint:
    npm run lint

# Run type checking
typecheck:
    npx tsc --noEmit

# Run tests
test:
    npm test

# CI check locally
ci: lint typecheck test
