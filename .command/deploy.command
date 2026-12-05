#!/usr/bin/env bash
# Push to GitHub, then rebuild + redeploy on Google Cloud (Cloud Build -> Cloud Run).
# Set DRY_RUN=1 to print the git/gcloud steps without running them.
set -euo pipefail

SCRIPT_PATH="${BASH_SOURCE[0]:-$0}"
SCRIPT_DIR="$(cd -- "$(dirname -- "$SCRIPT_PATH")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
cd -- "$REPO_ROOT"

export PATH="/opt/homebrew/bin:/opt/homebrew/share/google-cloud-sdk/bin:/usr/local/bin:/usr/local/share/google-cloud-sdk/bin:$PATH"

pause_if_finder_terminal() {
  if [ -t 0 ] && [ -t 1 ] && [ "${TERM_PROGRAM:-}" = "Apple_Terminal" ] && [ -z "${CI:-}" ] && [ -z "${NONINTERACTIVE:-}" ]; then
    printf "Press Return to close..."
    read -r _ || true
  fi
}

fail() {
  echo "ERROR: $*" >&2
  pause_if_finder_terminal
  exit 1
}

run() {
  if [ "${DRY_RUN:-0}" = "1" ]; then
    echo "[dry-run] $*"
  else
    "$@"
  fi
}

command -v git >/dev/null 2>&1 || fail "git is not installed."
command -v gcloud >/dev/null 2>&1 || fail "gcloud CLI is not installed (brew install --cask google-cloud-sdk)."

BRANCH="$(git rev-parse --abbrev-ref HEAD)"
[ "$BRANCH" != "HEAD" ] || fail "Not on a branch (detached HEAD). Check out a branch first."

echo "==> [1/3] Git: commit & push branch '$BRANCH'"

if [ -n "$(git status --porcelain)" ]; then
  echo "Uncommitted changes (ignored files such as .env are NOT included):"
  git status --short
  echo
  printf "Commit all of these and push? [y/N] "
  read -r answer || answer=""
  case "$answer" in
    y|Y|yes|YES) ;;
    *) fail "Cancelled. Nothing was committed, pushed or deployed." ;;
  esac
  default_msg="update: $(date '+%Y-%m-%d %H:%M')"
  printf "Commit message [%s]: " "$default_msg"
  read -r msg || msg=""
  msg="${msg:-$default_msg}"
  run git add -A
  run git commit -m "$msg"
else
  echo "Working tree clean, nothing to commit."
fi

if git rev-parse --abbrev-ref --symbolic-full-name "@{u}" >/dev/null 2>&1; then
  run git push
else
  run git push -u origin "$BRANCH"
fi

echo "==> [2/3] Google Cloud: rebuild & redeploy via Cloud Build (deploy.sh)"
if [ "${DRY_RUN:-0}" = "1" ]; then
  echo "[dry-run] ./deploy.sh"
else
  ./deploy.sh || fail "Cloud Build / Cloud Run deploy failed (see output above). Code was already pushed to GitHub."
fi

echo "==> [3/3] Done: pushed '$BRANCH' to GitHub and redeployed to Google Cloud."
pause_if_finder_terminal
