# syntax=docker/dockerfile:1

FROM node:22.23.2-alpine3.24 AS base

RUN apk update && \
    apk upgrade --no-cache

# ----------------------------------------
# Dependencies
# ----------------------------------------

FROM base AS deps

WORKDIR /app

COPY package.json package-lock.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma

RUN npm ci


# ----------------------------------------
# Build
# ----------------------------------------

FROM base AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_SANITY_PROJECT_ID
ARG NEXT_PUBLIC_SANITY_DATASET
ARG ADMIN_EMAIL

ENV NEXT_PUBLIC_SANITY_PROJECT_ID=$NEXT_PUBLIC_SANITY_PROJECT_ID
ENV NEXT_PUBLIC_SANITY_DATASET=$NEXT_PUBLIC_SANITY_DATASET
ENV ADMIN_EMAIL=$ADMIN_EMAIL
ENV NEXT_TELEMETRY_DISABLED=1

RUN --mount=type=secret,id=SANITY_API_TOKEN \
    --mount=type=secret,id=ADMIN_EMAIL \
    --mount=type=secret,id=DATABASE_URL \
    --mount=type=secret,id=RESEND_FROM_EMAIL \
    --mount=type=secret,id=INQUIRY_NOTIFICATION_EMAIL \
    export ADMIN_EMAIL="$(cat /run/secrets/ADMIN_EMAIL)" && \
    export SANITY_API_TOKEN="$(cat /run/secrets/SANITY_API_TOKEN)" && \
    export DATABASE_URL="$(cat /run/secrets/DATABASE_URL)" && \
    export RESEND_FROM_EMAIL="$(cat /run/secrets/RESEND_FROM_EMAIL)" && \
    export INQUIRY_NOTIFICATION_EMAIL="$(cat /run/secrets/INQUIRY_NOTIFICATION_EMAIL)" && \
    npm run build


# ----------------------------------------
# Production
# ----------------------------------------

FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Create non-root user
RUN apk update && apk upgrade --no-cache \
    && apk add --no-cache libstdc++ \
    && addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs \
    && rm -rf /usr/local/lib/node_modules \
                /usr/local/bin/npm \
                /usr/local/bin/npx \
                /usr/local/bin/corepack \
                /opt/yarn*

# Copy only the Node runtime
COPY --from=builder /usr/local/bin/node /usr/local/bin/node

# Nextjs standalone application
COPY --from=builder /app/public ./public

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]