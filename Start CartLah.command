#!/usr/bin/env bash
# Double-click this file in Finder. Choose:
#   1) Start local dev        (stops any running CartLah services first)
#   2) Push & redeploy        (git commit/push, then rebuild on Google Cloud)
# You can also pass the choice directly:  ./Start\ CartLah.command dev|deploy
set -euo pipefail

DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]:-$0}")" && pwd)/.command"

choice="${1:-}"
if [ -z "$choice" ]; then
  echo "CartLah"
  echo "  1) Start local dev"
  echo "  2) Push to GitHub + redeploy on Google Cloud"
  printf "Choose [1/2]: "
  read -r choice || choice=""
fi

case "$choice" in
  1|dev)    exec "$DIR/dev.command" ;;
  2|deploy) exec "$DIR/deploy.command" ;;
  *)
    echo "Unknown choice '$choice'. Run again and type 1 or 2."
    printf "Press Return to close..."; read -r _ || true
    exit 1
    ;;
esac
