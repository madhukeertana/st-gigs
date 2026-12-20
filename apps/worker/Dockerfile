FROM node:22-alpine AS base
RUN corepack enable pnpm
WORKDIR /app

FROM base AS deps
COPY pnpm-workspace.yaml package.json turbo.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/worker/package.json apps/worker/
COPY apps/api/prisma apps/api/prisma
RUN pnpm install --no-frozen-lockfile --filter @st-gigs/worker...

FROM deps AS build
COPY packages/shared packages/shared
COPY apps/worker apps/worker
RUN pnpm --filter @st-gigs/shared build
RUN pnpm --filter @st-gigs/worker build

FROM node:22-alpine AS runtime
WORKDIR /app
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY --from=build --chown=appuser:appgroup /app/apps/worker/dist ./apps/worker/dist
COPY --from=build --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=build --chown=appuser:appgroup /app/packages/shared/dist ./packages/shared/dist
USER appuser
CMD ["node", "apps/worker/dist/main.js"]
