#!/usr/bin/env bash
# Starts the mocks and the app in the background, then returns (proto-build §4).
set -euo pipefail
cd "$(dirname "$0")/.."
port="$(node -p 'require("./.devcontainer/devcontainer.json").forwardPorts[0]')"
mkdir -p .scratch
docker compose up -d --wait
docker compose exec -T db psql -U app -d app -v ON_ERROR_STOP=1 \
  -f /docker-entrypoint-initdb.d/003-supplier-improvement-requests.sql \
  -f /docker-entrypoint-initdb.d/004-equipment-inspection-tickets.sql \
  -f /docker-entrypoint-initdb.d/005-energy-saving-tasks.sql
[ -f app/.env ] || cp app/.env.example app/.env
[ -x node_modules/.bin/next ] || yarn install --frozen-lockfile --non-interactive
if curl -fs -o /dev/null --max-time 3 "http://localhost:$port"; then
  echo "the app already answers on port $port"
  exit 0
fi
nohup setsid yarn --cwd app dev --hostname 127.0.0.1 --port "$port" > .scratch/app.log 2>&1 < /dev/null &
for _ in $(seq 60); do
  curl -fs -o /dev/null --max-time 3 "http://localhost:$port" && { echo "the app answers on port $port"; exit 0; }
  sleep 2
done
echo "the app did not answer on port $port: see .scratch/app.log" >&2
exit 1
