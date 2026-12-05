# syntax=docker/dockerfile:1

# ==============================================================================
# Stage 1: Builder — typecheck + compile Vite React client & TypeScript server
# ==============================================================================
FROM node:22-slim AS builder

WORKDIR /app

# Install full dependencies (dev + prod) for TypeScript and Vite builds
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copy project sources & configs (secrets, .git, context/, docs/, scripts/, node_modules excluded via .dockerignore)
COPY . .

# Typecheck and build static SPA (dist/client) + compiled Node ESM server (dist/server + dist/shared)
RUN npm run typecheck && npm run build

# ==============================================================================
# Stage 2: Production Runner — single-container Cloud Run image (port 8080)
# ==============================================================================
FROM node:22-slim AS runner

WORKDIR /app

ENV NODE_ENV=production \
    PORT=8080 \
    CLOUD_RUN_REGION=asia-southeast1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Install minimal Python 3 + CA certificates so deterministic_fallback executes real Python 3 (stdlib only)
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Install production dependencies only
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev; fi \
  && npm cache clean --force

# Copy compiled client (dist/client), server (dist/server), and shared (dist/shared) bundles
COPY --chown=node:node --from=builder /app/dist ./dist

# Run as non-root user for container security
USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 8080) + '/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/server/index.js"]
