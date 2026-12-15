#!/usr/bin/env bash
set -euo pipefail

root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

case "${1:-}" in
  "")
    build=true
    ;;
  --skip-build)
    build=false
    ;;
  -h|--help)
    cat <<'HELP'
Usage: scripts/start-local-servers.sh [--skip-build]

Build once and start two CobraNova instances on loopback.
Public site:  port 3000, members demo disabled
Private demo: port 3110, members login enabled

Set COBRANOVA_PUBLIC_PORT or COBRANOVA_PRIVATE_PORT to choose other ports.
Press Ctrl+C to stop both servers.
HELP
    exit 0
    ;;
  *)
    printf 'Unknown option %s. Use --help for usage.\n' "$1" >&2
    exit 2
    ;;
esac
if (( $# > 1 )); then
  printf 'Use --help for usage.\n' >&2
  exit 2
fi

public_port="${COBRANOVA_PUBLIC_PORT:-3000}"
private_port="${COBRANOVA_PRIVATE_PORT:-3110}"
for port in "$public_port" "$private_port"; do
  if [[ ! "$port" =~ ^[1-9][0-9]{0,4}$ ]] || (( port > 65535 )); then
    printf 'Invalid port %s. Choose a number from 1 to 65535.\n' "$port" >&2
    exit 2
  fi
done
if [[ "$public_port" == "$private_port" ]]; then
  printf 'Choose different public and private ports.\n' >&2
  exit 2
fi
for port in "$public_port" "$private_port"; do
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN -t >/dev/null 2>&1; then
    printf 'Port %s is already in use. Choose another port or stop its current server.\n' "$port" >&2
    exit 1
  fi
done

next_cli="$root/node_modules/next/dist/bin/next"
if [[ ! -f "$next_cli" ]]; then
  printf 'Install the project dependencies before running the launcher.\n' >&2
  exit 1
fi
if [[ "$build" == true ]]; then
  COBRANOVA_STUDIO_E2E=0 COBRANOVA_MEMBERS_DEMO=0 COBRANOVA_DEMO_SESSION_SECRET="" pnpm build
elif [[ ! -s "$root/.next/BUILD_ID" ]]; then
  printf 'Run without --skip-build to create the production build.\n' >&2
  exit 1
fi

demo_secret="$(openssl rand -hex 32)"
public_pid=""
private_pid=""

cleanup() {
  local pid
  for pid in "$public_pid" "$private_pid"; do
    if [[ -n "$pid" ]]; then
      kill -TERM "$pid" 2>/dev/null || true
    fi
  done
  for pid in "$public_pid" "$private_pid"; do
    if [[ -n "$pid" ]]; then
      wait "$pid" 2>/dev/null || true
    fi
  done
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM HUP

COBRANOVA_STUDIO_E2E=0 COBRANOVA_MEMBERS_DEMO=0 COBRANOVA_DEMO_HTTP_LOOPBACK=0 COBRANOVA_DEMO_SESSION_SECRET="" \
  node "$next_cli" start --hostname 127.0.0.1 --port "$public_port" &
public_pid=$!
COBRANOVA_STUDIO_E2E=0 COBRANOVA_MEMBERS_DEMO=1 COBRANOVA_DEMO_HTTP_LOOPBACK=1 COBRANOVA_DEMO_SESSION_SECRET="$demo_secret" \
  node "$next_cli" start --hostname 127.0.0.1 --port "$private_port" &
private_pid=$!
unset demo_secret

public_url="http://127.0.0.1:$public_port/en"
private_url="http://127.0.0.1:$private_port/en/members/login"
both_running() {
  kill -0 "$public_pid" 2>/dev/null && kill -0 "$private_pid" 2>/dev/null
}

deadline=$((SECONDS + 20))
while both_running; do
  if curl --noproxy '*' -fsS --max-time 2 --output /dev/null "$public_url" 2>/dev/null \
    && curl --noproxy '*' -fsS --max-time 2 --output /dev/null "$private_url" 2>/dev/null; then
    printf '\nPublic site     %s\nPrivate demo   %s\nPress Ctrl+C to stop both servers.\n' "$public_url" "$private_url"
    while both_running; do
      sleep 1
    done
    printf 'A CobraNova server stopped. Closing the other instance.\n' >&2
    exit 1
  fi
  if (( SECONDS >= deadline )); then
    break
  fi
  sleep .25
done

printf 'The local CobraNova servers did not both start. See the server output above.\n' >&2
exit 1
