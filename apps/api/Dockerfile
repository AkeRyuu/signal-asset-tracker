FROM node:20-alpine

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/api/package.json ./apps/api/

RUN pnpm install

COPY packages/shared/ ./packages/shared/
RUN pnpm --filter @sat/shared build

COPY apps/api/ ./apps/api/

WORKDIR /app/apps/api
CMD ["pnpm", "start:dev"]
