#!/usr/bin/env bash
set -euo pipefail

# Start a local Postgres in Docker using defaults from .env (or .env.example).
# Creates a named volume for persistence and exposes port PG_PORT (default 5432).

ENV_FILE=".env"
if [ ! -f "$ENV_FILE" ]; then
  ENV_FILE=".env.example"
fi

set -a
# shellcheck source=/dev/null
. "$ENV_FILE"
set +a

POSTGRES_USER=${POSTGRES_USER:-postgres}
POSTGRES_PASSWORD=${POSTGRES_PASSWORD:-postgres}
POSTGRES_DB=${POSTGRES_DB:-tabletennis}
PG_PORT=${PG_PORT:-5432}
PG_CONTAINER_NAME=${PG_CONTAINER_NAME:-tabletennis-postgres}
PG_VOLUME_NAME=${PG_VOLUME_NAME:-tabletennis_pgdata}

# Ensure Docker volume exists
if ! docker volume inspect "$PG_VOLUME_NAME" >/dev/null 2>&1; then
  docker volume create "$PG_VOLUME_NAME" >/dev/null
fi

EXISTING_ID=$(docker ps -aq -f name="^/${PG_CONTAINER_NAME}$" || true)
RUNNING_ID=$(docker ps -q -f name="^/${PG_CONTAINER_NAME}$" || true)

if [ -n "$EXISTING_ID" ]; then
  if [ -n "$RUNNING_ID" ]; then
    echo "Postgres container '$PG_CONTAINER_NAME' is already running."
  else
    echo "Starting existing Postgres container '$PG_CONTAINER_NAME'..."
    docker start "$PG_CONTAINER_NAME" >/dev/null
  fi
else
  echo "Creating and starting Postgres container '$PG_CONTAINER_NAME'..."
  docker run -d --name "$PG_CONTAINER_NAME" \
    -e POSTGRES_USER="$POSTGRES_USER" \
    -e POSTGRES_PASSWORD="$POSTGRES_PASSWORD" \
    -e POSTGRES_DB="$POSTGRES_DB" \
    -p "${PG_PORT}:5432" \
    -v "${PG_VOLUME_NAME}:/var/lib/postgresql/data" \
    postgres:16-alpine >/dev/null
fi

DB_URL="postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@localhost:${PG_PORT}/${POSTGRES_DB}?schema=public"
echo "Postgres is ready in container '$PG_CONTAINER_NAME'."
echo "Use DATABASE_URL=\"$DB_URL\""

