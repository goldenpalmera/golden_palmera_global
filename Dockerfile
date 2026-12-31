# syntax=docker/dockerfile:1

# ----------------------------------------
# Base
# ----------------------------------------

FROM node:26.15.1-alpine3.24 AS base

ENV NEXT_TELEMETRY_DISABLED=1

RUN apk update && apk upgrade --no-cache

# Enable the pnpm version declared in package.json
RUN npm install -g pnpm@11.29.1

# ----------------------------------------
# Dependencies
# ----------------------------------------

FROM base AS deps

WORKDIR /app

# Copy pnpm manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy Prisma configuration and schema
COPY prisma.config.ts ./
COPY prisma ./prisma

# Install dependencies and generate Prisma Client.
# A placeholder URL is sufficient for Prisma generation;
# no database connection is made.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" \
    pnpm install --frozen-lockfile

# ----------------------------------------
# Build
# ----------------------------------------

FROM base AS builder

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

# Copy dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy application source
COPY . .

# Restore generated Prisma Client in case it is gitignored
COPY --from=deps /app/app/generated/prisma ./app/generated/prisma

# Public build-time variables
ARG NEXT_PUBLIC_SANITY_PROJECT_ID
ARG NEXT_PUBLIC_SANITY_DATASET
ARG ADMIN_EMAIL

ENV NEXT_PUBLIC_SANITY_PROJECT_ID=$NEXT_PUBLIC_SANITY_PROJECT_ID
ENV NEXT_PUBLIC_SANITY_DATASET=$NEXT_PUBLIC_SANITY_DATASET
ENV ADMIN_EMAIL=$ADMIN_EMAIL

# Build application using BuildKit secrets
RUN --mount=type=secret,id=SANITY_API_TOKEN \
    --mount=type=secret,id=ADMIN_EMAIL \
    --mount=type=secret,id=DATABASE_URL \
    --mount=type=secret,id=UPSTASH_REDIS_REST_URL \
    --mount=type=secret,id=UPSTASH_REDIS_REST_TOKEN \
    --mount=type=secret,id=RESEND_FROM_EMAIL \
    --mount=type=secret,id=INQUIRY_NOTIFICATION_EMAIL \
    export SANITY_API_TOKEN="$(cat /run/secrets/SANITY_API_TOKEN)" && \
    export ADMIN_EMAIL="$(cat /run/secrets/ADMIN_EMAIL)" && \
    export DATABASE_URL="$(cat /run/secrets/DATABASE_URL)" && \
    export UPSTASH_REDIS_REST_URL="$(cat /run/secrets/UPSTASH_REDIS_REST_URL)" && \
    export UPSTASH_REDIS_REST_TOKEN="$(cat /run/secrets/UPSTASH_REDIS_REST_TOKEN)" && \
    export RESEND_FROM_EMAIL="$(cat /run/secrets/RESEND_FROM_EMAIL)" && \
    export INQUIRY_NOTIFICATION_EMAIL="$(cat /run/secrets/INQUIRY_NOTIFICATION_EMAIL)" && \
    pnpm run build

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
RUN apk add --no-cache libstdc++ \
    && addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs \
    && rm -rf /usr/local/lib/node_modules \
       /usr/local/bin/npm \
       /usr/local/bin/npx \
       /usr/local/bin/corepack \
       /opt/yarn*

# Copy Node.js runtime
COPY --from=builder /usr/local/bin/node /usr/local/bin/node

# Copy standalone Next.js output
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Run as non-root
USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
