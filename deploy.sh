#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# CartLah — One-Command Google Cloud Build CI -> Cloud Run Deploy (asia-southeast1)
#
# Uses Google Cloud Build CI (`cloudbuild.yaml`) by default:
#   1. Enables required GCP APIs (Cloud Build, Cloud Run, Artifact Registry, Secret Manager)
#   2. Ensures Artifact Registry Docker repo exists in asia-southeast1
#   3. Grants Cloud Build SA required Cloud Run / Artifact Registry IAM roles (idempotent)
#   4. Detects `gemini-api-key` / `ap2-hmac-secret` in Secret Manager (never prints values)
#   5. Submits `cloudbuild.yaml` (typecheck -> build -> 12-check E2E gate -> Docker -> Cloud Run -> live smoke)
#   6. Runs full local `verify:e2e` suite against the live public Cloud Run URL
#
# Usage:
#   ./deploy.sh                           # Uses active gcloud project
#   GCP_PROJECT_ID=my-proj ./deploy.sh    # Explicit GCP project
#
# Optional Continuous GitHub -> Cloud Build CI Trigger (push to main):
#   gcloud builds triggers create github \
#     --name="cartlah-main-ci" \
#     --repo-owner="Meaookung144" \
#     --repo-name="gcp-justbuildlah" \
#     --branch-pattern="^main$" \
#     --build-config="cloudbuild.yaml" \
#     --region="asia-southeast1"
# ==============================================================================

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

export PATH="/opt/homebrew/bin:/opt/homebrew/share/google-cloud-sdk/bin:/usr/local/bin:/usr/local/share/google-cloud-sdk/bin:${PATH}"

SERVICE_NAME="${SERVICE_NAME:-cartlah}"
REGION="${REGION:-asia-southeast1}"
AR_REPO="${AR_REPO:-cartlah}"
PROJECT_ID="${GCP_PROJECT_ID:-$(gcloud config get-value project 2>/dev/null || true)}"
GITHUB_REPO_URL="${GITHUB_REPO_URL:-https://github.com/Meaookung144/gcp-justbuildlah}"
MIN_INSTANCES="${MIN_INSTANCES:-1}"
MAX_INSTANCES="${MAX_INSTANCES:-5}"
# Every other host (incl. the default *.run.app URL) 301-redirects here. Set CANONICAL_HOST= to disable.
CANONICAL_HOST="${CANONICAL_HOST-cartlah.cloud.run}"

if ! command -v gcloud >/dev/null 2>&1; then
  echo "ERROR: gcloud CLI is not installed. Install with: brew install --cask google-cloud-sdk" >&2
  exit 1
fi

ACTIVE_ACCOUNT="$(gcloud auth list --filter=status:ACTIVE --format='value(account)' 2>/dev/null || true)"
if [[ -z "${ACTIVE_ACCOUNT}" ]]; then
  echo "ERROR: No active gcloud account. Run: gcloud auth login" >&2
  exit 1
fi

if [[ -z "${PROJECT_ID}" || "${PROJECT_ID}" == "(unset)" ]]; then
  echo "ERROR: No GCP project configured. Set GCP_PROJECT_ID=<project-id> or run: gcloud config set project <project-id>" >&2
  exit 1
fi

echo "==> Starting Google Cloud Build CI -> Cloud Run deployment"
echo "    Account : ${ACTIVE_ACCOUNT}"
echo "    Project : ${PROJECT_ID}"
echo "    Region  : ${REGION}"
echo "    Service : ${SERVICE_NAME}"
echo "    AR Repo : ${AR_REPO}"

# 1. Enable required Google Cloud APIs
echo "==> [1/5] Enabling Cloud Build, Cloud Run, Artifact Registry & Secret Manager APIs..."
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  --project "${PROJECT_ID}" \
  --quiet

# 2. Ensure Artifact Registry Docker repository exists in asia-southeast1
echo "==> [2/5] Ensuring Artifact Registry repo '${AR_REPO}' exists in ${REGION}..."
if ! gcloud artifacts repositories describe "${AR_REPO}" \
  --project "${PROJECT_ID}" \
  --location "${REGION}" >/dev/null 2>&1; then
  gcloud artifacts repositories create "${AR_REPO}" \
    --project "${PROJECT_ID}" \
    --location "${REGION}" \
    --repository-format docker \
    --description "CartLah Cloud Build CI container images" \
    --quiet
fi

# 3. Ensure Cloud Build & default Compute service accounts have deploy permissions
echo "==> [3/5] Ensuring Cloud Build IAM bindings for Cloud Run & Artifact Registry..."
PROJECT_NUMBER="$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')"
CB_SA="${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com"
COMPUTE_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

for SA in "${CB_SA}" "${COMPUTE_SA}"; do
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA}" \
    --role="roles/run.admin" \
    --condition=None \
    --quiet >/dev/null 2>&1 || true
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA}" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None \
    --quiet >/dev/null 2>&1 || true
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA}" \
    --role="roles/artifactregistry.writer" \
    --condition=None \
    --quiet >/dev/null 2>&1 || true
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA}" \
    --role="roles/logging.logWriter" \
    --condition=None \
    --quiet >/dev/null 2>&1 || true
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA}" \
    --role="roles/storage.objectAdmin" \
    --condition=None \
    --quiet >/dev/null 2>&1 || true
done

# 4. Detect Secret Manager entries (names only — never print values)
GEMINI_SECRET_SUB=""
AP2_SECRET_SUB=""
DATABASE_SECRET_SUB=""

if gcloud secrets describe gemini-api-key --project "${PROJECT_ID}" >/dev/null 2>&1; then
  GEMINI_SECRET_SUB="gemini-api-key:latest"
  echo "    Secret  : Mounting Secret Manager 'gemini-api-key:latest' as GEMINI_API_KEY"
  gcloud secrets add-iam-policy-binding gemini-api-key \
    --project "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet >/dev/null 2>&1 || true
elif [[ -n "${GEMINI_API_KEY:-}" ]]; then
  echo "    Secret  : Creating/updating Secret Manager 'gemini-api-key' from shell GEMINI_API_KEY"
  gcloud secrets create gemini-api-key --replication-policy="automatic" --project "${PROJECT_ID}" --quiet >/dev/null 2>&1 || true
  printf '%s' "${GEMINI_API_KEY}" | gcloud secrets versions add gemini-api-key --data-file=- --project "${PROJECT_ID}" --quiet >/dev/null
  gcloud secrets add-iam-policy-binding gemini-api-key \
    --project "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet >/dev/null 2>&1 || true
  GEMINI_SECRET_SUB="gemini-api-key:latest"
else
  echo "    Secret  : 'gemini-api-key' not found in Secret Manager (deploying with verified_snapshot + real Python 3 fallback)"
fi

# Optional failover keys: secrets gemini-api-key-2 / gemini-api-key-3, or shell GEMINI_API_KEY_2 / _3.
GEMINI_SECRET_2_SUB=""
GEMINI_SECRET_3_SUB=""
for N in 2 3; do
  SECRET_NAME="gemini-api-key-${N}"
  SHELL_VAR="GEMINI_API_KEY_${N}"
  if ! gcloud secrets describe "${SECRET_NAME}" --project "${PROJECT_ID}" >/dev/null 2>&1; then
    if [[ -n "${!SHELL_VAR:-}" ]]; then
      echo "    Secret  : Creating Secret Manager '${SECRET_NAME}' from shell ${SHELL_VAR}"
      gcloud secrets create "${SECRET_NAME}" --replication-policy="automatic" --project "${PROJECT_ID}" --quiet >/dev/null 2>&1 || true
      printf '%s' "${!SHELL_VAR}" | gcloud secrets versions add "${SECRET_NAME}" --data-file=- --project "${PROJECT_ID}" --quiet >/dev/null
    else
      continue
    fi
  fi
  echo "    Secret  : Mounting Secret Manager '${SECRET_NAME}:latest' as ${SHELL_VAR} (failover)"
  gcloud secrets add-iam-policy-binding "${SECRET_NAME}" \
    --project "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet >/dev/null 2>&1 || true
  if [[ "${N}" == "2" ]]; then GEMINI_SECRET_2_SUB="${SECRET_NAME}:latest"; else GEMINI_SECRET_3_SUB="${SECRET_NAME}:latest"; fi
done

if gcloud secrets describe ap2-hmac-secret --project "${PROJECT_ID}" >/dev/null 2>&1; then
  AP2_SECRET_SUB="ap2-hmac-secret:latest"
  echo "    Secret  : Mounting Secret Manager 'ap2-hmac-secret:latest' as AP2_HMAC_SECRET"
  gcloud secrets add-iam-policy-binding ap2-hmac-secret \
    --project "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet >/dev/null 2>&1 || true
elif [[ -n "${AP2_HMAC_SECRET:-}" ]]; then
  echo "    Secret  : Creating/updating Secret Manager 'ap2-hmac-secret' from shell AP2_HMAC_SECRET"
  gcloud secrets create ap2-hmac-secret --replication-policy="automatic" --project "${PROJECT_ID}" --quiet >/dev/null 2>&1 || true
  printf '%s' "${AP2_HMAC_SECRET}" | gcloud secrets versions add ap2-hmac-secret --data-file=- --project "${PROJECT_ID}" --quiet >/dev/null
  gcloud secrets add-iam-policy-binding ap2-hmac-secret \
    --project "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet >/dev/null 2>&1 || true
  AP2_SECRET_SUB="ap2-hmac-secret:latest"
fi

if gcloud secrets describe neon-database-url --project "${PROJECT_ID}" >/dev/null 2>&1; then
  DATABASE_SECRET_SUB="neon-database-url:latest"
  echo "    Secret  : Mounting Secret Manager 'neon-database-url:latest' as DATABASE_URL"
  gcloud secrets add-iam-policy-binding neon-database-url \
    --project "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet >/dev/null 2>&1 || true
elif [[ -n "${DATABASE_URL:-}" ]]; then
  echo "    Secret  : Creating/updating Secret Manager 'neon-database-url' from shell DATABASE_URL"
  gcloud secrets create neon-database-url --replication-policy="automatic" --project "${PROJECT_ID}" --quiet >/dev/null 2>&1 || true
  printf '%s' "${DATABASE_URL}" | gcloud secrets versions add neon-database-url --data-file=- --project "${PROJECT_ID}" --quiet >/dev/null
  gcloud secrets add-iam-policy-binding neon-database-url \
    --project "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet >/dev/null 2>&1 || true
  DATABASE_SECRET_SUB="neon-database-url:latest"
fi

DB_SECRET_SUB=""
if gcloud secrets describe database-url --project "${PROJECT_ID}" >/dev/null 2>&1; then
  DB_SECRET_SUB="database-url:latest"
  echo "    Secret  : Mounting Secret Manager 'database-url:latest' as DATABASE_URL"
  gcloud secrets add-iam-policy-binding database-url \
    --project "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet >/dev/null 2>&1 || true
elif [[ -n "${DATABASE_URL:-}" ]]; then
  echo "    Secret  : Creating/updating Secret Manager 'database-url' from shell DATABASE_URL"
  gcloud secrets create database-url --replication-policy="automatic" --project "${PROJECT_ID}" --quiet >/dev/null 2>&1 || true
  printf '%s' "${DATABASE_URL}" | gcloud secrets versions add database-url --data-file=- --project "${PROJECT_ID}" --quiet >/dev/null
  gcloud secrets add-iam-policy-binding database-url \
    --project "${PROJECT_ID}" \
    --member="serviceAccount:${COMPUTE_SA}" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet >/dev/null 2>&1 || true
  DB_SECRET_SUB="database-url:latest"
else
  echo "    Secret  : 'database-url' not found in Secret Manager (history persistence disabled)"
fi

# 5. Submit full Google Cloud Build CI/CD pipeline (`cloudbuild.yaml`)
echo "==> [4/5] Submitting Google Cloud Build CI pipeline (cloudbuild.yaml)..."
SUBSTITUTIONS="_CANONICAL_HOST=${CANONICAL_HOST},_SERVICE=${SERVICE_NAME},_REGION=${REGION},_AR_REPO=${AR_REPO},_MIN_INSTANCES=${MIN_INSTANCES},_MAX_INSTANCES=${MAX_INSTANCES},_GITHUB_REPO_URL=${GITHUB_REPO_URL}"
if [[ -n "${GEMINI_SECRET_SUB}" ]]; then
  SUBSTITUTIONS="${SUBSTITUTIONS},_GEMINI_SECRET=${GEMINI_SECRET_SUB}"
fi
if [[ -n "${GEMINI_SECRET_2_SUB}" ]]; then
  SUBSTITUTIONS="${SUBSTITUTIONS},_GEMINI_SECRET_2=${GEMINI_SECRET_2_SUB}"
fi
if [[ -n "${GEMINI_SECRET_3_SUB}" ]]; then
  SUBSTITUTIONS="${SUBSTITUTIONS},_GEMINI_SECRET_3=${GEMINI_SECRET_3_SUB}"
fi
if [[ -n "${AP2_SECRET_SUB}" ]]; then
  SUBSTITUTIONS="${SUBSTITUTIONS},_AP2_SECRET=${AP2_SECRET_SUB}"
fi
if [[ -n "${DB_SECRET_SUB}" ]]; then
  SUBSTITUTIONS="${SUBSTITUTIONS},_DB_SECRET=${DB_SECRET_SUB}"
fi
if [[ -n "${DATABASE_SECRET_SUB}" ]]; then
  SUBSTITUTIONS="${SUBSTITUTIONS},_DATABASE_SECRET=${DATABASE_SECRET_SUB}"
fi

gcloud builds submit \
  --project "${PROJECT_ID}" \
  --config cloudbuild.yaml \
  --substitutions "${SUBSTITUTIONS}" \
  .

SERVICE_URL="$(gcloud run services describe "${SERVICE_NAME}" \
  --project "${PROJECT_ID}" \
  --region "${REGION}" \
  --format='value(status.url)')"
DETERMINISTIC_URL="https://${SERVICE_NAME}-${PROJECT_NUMBER}.${REGION}.run.app"
if [[ -n "${CANONICAL_HOST}" ]]; then
  LIVE_URL="https://${CANONICAL_HOST}"
else
  LIVE_URL="${SERVICE_URL:-${DETERMINISTIC_URL}}"
fi

echo ""
echo "==> [5/5] Google Cloud Build CI deployment succeeded!"
echo "    Primary URL : ${DETERMINISTIC_URL}"
echo "    Service URL : ${SERVICE_URL}"
if [[ -f "scripts/verify-e2e.mjs" ]] && command -v node >/dev/null 2>&1; then
  echo "==> Running full 12-check E2E verification suite against live Cloud Run URL..."
  BASE_URL="${LIVE_URL}" npm run verify:e2e
fi

echo ""
echo "LIVE CLOUD RUN URL: ${LIVE_URL}"
