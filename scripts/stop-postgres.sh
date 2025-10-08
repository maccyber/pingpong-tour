#!/usr/bin/env bash
set -euo pipefail

# Stop and remove the local Postgres Docker container and volume.

ENV_FILE=".env"
if [ ! -f "$ENV_FILE" ]; then
  ENV_FILE=".env.example"
fi

set -a
# shellcheck source=/dev/null
. "$ENV_FILE"
set +a

PG_CONTAINER_NAME=${PG_CONTAINER_NAME:-tabletennis-postgres}
PG_VOLUME_NAME=${PG_VOLUME_NAME:-tabletennis_pgdata}

EXISTING_ID=$(docker ps -aq -f name="^/${PG_CONTAINER_NAME}$" || true)
RUNNING_ID=$(docker ps -q -f name="^/${PG_CONTAINER_NAME}$" || true)

if [ -n "$RUNNING_ID" ]; then
  echo "Stopping container '$PG_CONTAINER_NAME'..."
  docker stop "$PG_CONTAINER_NAME" >/dev/null
fi

if [ -n "$EXISTING_ID" ]; then
  echo "Removing container '$PG_CONTAINER_NAME'..."
  docker rm "$PG_CONTAINER_NAME" >/dev/null
fi

if docker volume inspect "$PG_VOLUME_NAME" >/dev/null 2>&1; then
  echo "Removing volume '$PG_VOLUME_NAME'..."
  docker volume rm "$PG_VOLUME_NAME" >/dev/null
fi

echo "Postgres container and volume removed."

