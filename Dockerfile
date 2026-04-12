# ───────────────────────────────────────────────
# Stage 1 — Install dependencies & compile TS
# ───────────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

# Copy only package manifests first to leverage Docker layer cache
COPY package.json package-lock.json ./

RUN npm ci

# Copy source code & config
COPY tsconfig.json ./
COPY src/ ./src/

# Compile TypeScript → dist/
RUN npm run build

# ───────────────────────────────────────────────
# Stage 2 — Production image
# ───────────────────────────────────────────────
FROM node:22-alpine AS production

# Metadata
LABEL maintainer="bg-dojo"
LABEL description="bg-dojo REST API — martial arts class management"

WORKDIR /app

# Install only production deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled output from builder
COPY --from=builder /app/dist ./dist

# Copy SQL migrations (not handled by tsc)
COPY --from=builder /app/src/shared/infrastructure/database/migrations ./dist/shared/infrastructure/database/migrations

# Non-root user for security
RUN addgroup -S dojo && adduser -S dojo -G dojo
USER dojo

# Expose the application port
EXPOSE 3000

# Health-check (adjust path if you add a /health endpoint)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/v1/health || exit 1

CMD ["node", "dist/server.js"]
