#!/usr/bin/env bash
set -euo pipefail

SCRIPT_PATH="${BASH_SOURCE[0]:-$0}"
SCRIPT_DIR="$(cd -- "$(dirname -- "$SCRIPT_PATH")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
cd -- "$REPO_ROOT"

pause_if_finder_terminal() {
  if [ -t 0 ] && [ -t 1 ] && [ "${TERM_PROGRAM:-}" = "Apple_Terminal" ] && [ -z "${CI:-}" ] && [ -z "${NONINTERACTIVE:-}" ]; then
    printf "Press Return to close..."
    read -r _ || true
  fi
}

resolve_node_path() {
  local dir candidate ver node_major
  for dir in \
    "/opt/homebrew/opt/node@22/bin" \
    "/opt/homebrew/bin" \
    "/usr/local/opt/node@22/bin" \
    "/usr/local/bin" \
    "$HOME/.volta/bin" \
    "$HOME/.asdf/shims" \
    "$HOME/.local/share/mise/shims" \
    "$HOME/.fnm" \
    "$HOME/.local/share/fnm" \
    "$HOME/Library/Application Support/fnm"
  do
    if [ -d "$dir" ]; then
      PATH="$dir:$PATH"
    fi
  done
  export PATH

  if command -v fnm >/dev/null 2>&1; then
    eval "$(fnm env 2>/dev/null)" || true
  fi

  node_major=0
  if command -v node >/dev/null 2>&1; then
    node_major="$(node -p 'Number(process.versions.node.split(".")[0]) || 0' 2>/dev/null || echo 0)"
  fi

  if [ "${node_major:-0}" -lt 22 ] && [ -d "$HOME/.nvm/versions/node" ]; then
    local best_nvm_bin=""
    for candidate in "$HOME"/.nvm/versions/node/v*/bin; do
      if [ -x "$candidate/node" ]; then
        ver="$("$candidate/node" -p 'Number(process.versions.node.split(".")[0]) || 0' 2>/dev/null || echo 0)"
        if [ "${ver:-0}" -ge 22 ]; then
          best_nvm_bin="$candidate"
        fi
      fi
    done
    if [ -n "$best_nvm_bin" ]; then
      PATH="$best_nvm_bin:$PATH"
      export PATH
    fi
  fi
}

resolve_node_path

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "ERROR: Node.js 22 or newer is required, but node/npm were not found on PATH." >&2
  pause_if_finder_terminal
  exit 1
fi

NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0]) || 0' 2>/dev/null || echo 0)"
if [ "${NODE_MAJOR:-0}" -lt 22 ]; then
  echo "ERROR: Node.js >= 22.0.0 is required (found $(node -v)). Install Node 22+ and retry." >&2
  pause_if_finder_terminal
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Installing project dependencies..."
  if [ -f package-lock.json ]; then
    npm ci
  else
    npm install
  fi
fi

if [ ! -f .env ] && [ -f .env.example ]; then
  echo "No .env found. Copying .env.example (Gemini features stay off until GEMINI_API_KEY is set)."
  cp .env.example .env
fi

# Read PORT / VITE_PORT from .env when not set in the shell (the server loads .env too).
env_value() {
  [ -f .env ] || return 0
  sed -n "s/^[[:space:]]*$1[[:space:]]*=[[:space:]]*['\"]\{0,1\}\([^'\"#[:space:]]*\).*/\1/p" .env | tail -n 1
}

SERVER_PORT="${PORT:-$(env_value PORT)}"
SERVER_PORT="${SERVER_PORT:-8080}"
CLIENT_PORT="${VITE_PORT:-$(env_value VITE_PORT)}"
CLIENT_PORT="${CLIENT_PORT:-5173}"

# Stop every CartLah service that is already running before starting a new one:
# anything launched from this repo's node_modules (concurrently, tsx, vite, esbuild)
# plus whatever is still listening on the API / UI ports.
stop_existing_services() {
  local pids="" pid port i
  pids="$(pgrep -f "$REPO_ROOT/node_modules/" 2>/dev/null || true)"
  if command -v lsof >/dev/null 2>&1; then
    for port in "$SERVER_PORT" "$CLIENT_PORT"; do
      pids="$pids $(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)"
    done
  fi
  pids="$(echo $pids | tr ' ' '\n' | grep -E '^[0-9]+$' | grep -vx "$$" | sort -u | tr '\n' ' ' || true)"
  [ -n "${pids// /}" ] || return 0

  echo "Stopping running CartLah services (PID: $pids)..."
  for pid in $pids; do kill -TERM "$pid" 2>/dev/null || true; done

  for i in 1 2 3 4 5 6 7 8 9 10; do
    local alive=""
    for pid in $pids; do kill -0 "$pid" 2>/dev/null && alive="$alive $pid"; done
    [ -n "$alive" ] || return 0
    sleep 0.5
  done
  for pid in $pids; do kill -KILL "$pid" 2>/dev/null || true; done
  sleep 0.5
}

stop_existing_services

if command -v lsof >/dev/null 2>&1; then
  for check_port in "$SERVER_PORT" "$CLIENT_PORT"; do
    existing_pids="$(lsof -tiTCP:"$check_port" -sTCP:LISTEN 2>/dev/null || true)"
    if [ -n "$existing_pids" ]; then
      echo "ERROR: Port $check_port is still in use (PID: $(echo "$existing_pids" | tr '\n' ' ')) and could not be freed." >&2
      pause_if_finder_terminal
      exit 1
    fi
  done
fi

OPENER_PID=""
DEV_PID=""
cleanup() {
  local exit_code=$?
  trap - INT TERM EXIT
  if [ -n "${OPENER_PID:-}" ]; then
    kill "$OPENER_PID" 2>/dev/null || true
    wait "$OPENER_PID" 2>/dev/null || true
  fi
  if [ -n "${DEV_PID:-}" ]; then
    pkill -TERM -P "$DEV_PID" 2>/dev/null || true
    kill -TERM "$DEV_PID" 2>/dev/null || true
    wait "$DEV_PID" 2>/dev/null || true
  fi
  exit "$exit_code"
}
trap cleanup INT TERM EXIT

echo "Starting CartLah in dev mode (API on http://localhost:${SERVER_PORT}, Vite on http://localhost:${CLIENT_PORT})..."
echo "Opening http://localhost:${CLIENT_PORT} once it is ready. Press Control-C to stop."

if [ -z "${CI:-}" ] && [ -z "${NONINTERACTIVE:-}" ] && [ "${NO_OPEN:-0}" != "1" ] && command -v open >/dev/null 2>&1; then
  (
    i=0
    while [ "$i" -lt 60 ]; do
      if curl -fsS -o /dev/null "http://127.0.0.1:${CLIENT_PORT}" 2>/dev/null || curl -fsS -o /dev/null "http://localhost:${CLIENT_PORT}" 2>/dev/null; then
        open "http://localhost:${CLIENT_PORT}" >/dev/null 2>&1 || true
        exit 0
      fi
      sleep 1
      i=$((i + 1))
    done
  ) &
  OPENER_PID=$!
fi

npm run dev &
DEV_PID=$!
wait "$DEV_PID"
