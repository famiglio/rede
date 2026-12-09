# syntax=docker/dockerfile:1

# Build stage: the tools, the development dependencies and the source.
# Replace <64-character-image-digest> (e.g. via `docker buildx imagetools inspect`).
FROM node:26-slim@sha256:<64-character-image-digest> AS builder
WORKDIR /app
# The pnpm version of `packageManager` in package.json.
RUN npm install --global pnpm@12.28.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY tsconfig*.json ./
COPY src ./src
RUN pnpm run build && pnpm prune --prod

# Final stage: the runtime, the production dependencies and the build output.
FROM node:26-slim@sha256:<64-character-image-digest>
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder --chown=node:node /app/package.json ./
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
