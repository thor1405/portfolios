# syntax=docker/dockerfile:1
# ─────────────────────────────────────────────────────────────────────────────
#  Johan Colaco portfolio: production image for Raspberry Pi 5 (linux/arm64)
#  Also works on x86-64. Multi-stage: deps → build → minimal runtime.
#
#  Build on the Pi:    docker build -t portfolio .
#  Run:                docker run -d -p 3000:3000 --env-file .env --restart unless-stopped portfolio
#  Or simply:          docker compose up -d --build
# ─────────────────────────────────────────────────────────────────────────────
ARG NODE_VERSION=22

# 1) Install dependencies (cached unless package files change)
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# 2) Build the Next.js app in standalone mode
FROM node:${NODE_VERSION}-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Public site URL is baked into metadata, sitemap and Open Graph at build time.
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} \
    NEXT_TELEMETRY_DISABLED=1 \
    # keeps the build within memory on 2–4 GB Pi models
    NODE_OPTIONS=--max-old-space-size=2048
RUN npm run build

# 3) Minimal runtime: only the standalone server, static assets and public/
FROM node:${NODE_VERSION}-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/robots.txt > /dev/null || exit 1
CMD ["node", "server.js"]
