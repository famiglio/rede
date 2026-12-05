---
id: writing-dockerfiles
description: 'Build container images that are small, repeatable, and do not run as root.'
labels: [tooling, security]
---

# Docker

> Build container images that are small, repeatable, and do not run as root.

---

## Purpose

A small image starts faster and has fewer weak points.

## Prerequisites

- The application runs on your computer.

## Dependencies

- Docker 24 or later
- Optional: [Hadolint](https://github.com/hadolint/hadolint), which checks the Dockerfile, and [Trivy](https://trivy.dev/), which looks for known vulnerabilities

---

## Build a small image

### Correct way

- Build in one stage, and copy only the result to a second one.
- Copy the lock file before the source code, so Docker can reuse the installed dependencies.
- List `.git`, `node_modules`, and `.env` files in `.dockerignore`.

### Bad way

```dockerfile
FROM node:latest
COPY . .
RUN npm install
```

`latest` can change at any time, and every code change installs everything again.

## Run it safely

### Correct way

```dockerfile
USER node
CMD ["node", "dist/index.js"]
```

Pass secrets when the container starts.

### Bad way

```dockerfile
ENV API_KEY=abc123
CMD node dist/index.js
```

Anyone who has the image can read the key. Without the list form, the application may not shut down cleanly.

---

## Examples

```dockerfile
FROM node:24-slim AS builder
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build && pnpm prune --prod

FROM node:24-slim
WORKDIR /app
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER node
CMD ["node", "dist/index.js"]
```

---

## Verification

```bash
docker build -t app .
docker run --rm --entrypoint id app
```

The second command must not show `uid=0`.

## Troubleshooting

| Problem                                     | Solution                                                               |
| ------------------------------------------- | ---------------------------------------------------------------------- |
| The application cannot write a file         | The normal user does not own the folder. Use `COPY --chown=node:node`. |
| Every build installs the dependencies again | Copy the lock file and install before you copy the source code.        |
| `corepack: not found`                       | Node.js 25 and later do not include it. Install pnpm with npm instead. |

## Related

- [Secrets](./managing-secrets.md): Keep passwords, keys, and tokens out of Git, logs, and the browser.
- [Supply chain security](./securing-dependencies.md): Reduce the risk that comes from the packages you install.
