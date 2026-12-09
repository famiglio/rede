---
name: create-dockerfile
description: Write or review a small, repeatable Dockerfile that does not run as root - a multi-stage build from a pinned base image, cached dependency layers, a frozen install with the project's package manager, no secrets in ENV, ARG or copied files, an exec-form command, and a strict .dockerignore - then check it with Hadolint and Trivy. Use when the user creates or reviews a Dockerfile or .dockerignore, containerizes an app, or when an image is large, slow to build, uses latest, runs as root, holds a secret or does not stop on SIGTERM.
license: MIT
compatibility: Requires Docker with BuildKit. Optional - Hadolint and Trivy.
metadata:
  author: famiglio
  standard: containers
---

# Create Dockerfile

Build images in stages from a pinned base, with only what runs, as a normal user and with no secret, as the containers standard says.

<!-- famiglio:requirements:start containers -->
<!-- Copied from the containers standard by `pnpm sync:skills`. Do not edit. -->

- **CT-1** (must) Build in one stage, and copy only the runtime files to a final stage, so build tools, development dependencies and the source never ship.
- **CT-2** (must) Pin the base image to an immutable digest. Never use `latest` or an unqualified mutable tag.
- **CT-3** (should) Copy the manifests and the lock file, install, then copy the source, so the installed dependencies stay cached.
- **CT-4** (must) Install with the lock file frozen (DP-2), and with the package manager version of the project.
- **CT-5** (must) Keep a strict `.dockerignore` with at least `.git`, `node_modules`, build output, tests, `.env`, `.env.*` and logs.
- **CT-6** (must) Run the process as a normal user, such as `USER node` or a numeric UID, and give it the files it writes with `COPY --chown`.
- **CT-7** (must not) Put secrets in `ENV`, `ARG` or a copied `.env` file. Pass them when the container starts, or use `RUN --mount=type=secret` at build time (SC-1).
- **CT-8** (must) Start the process with the exec form, `CMD ["node", "dist/index.js"]`, so it receives `SIGTERM` and stops cleanly.
- **CT-9** (should) Check the `Dockerfile` with Hadolint, and the image with Trivy, for high and critical vulnerabilities.

<!-- famiglio:requirements:end -->

## Steps

1. **Read the app and its current files:** how it builds and starts, its package manager in `packageManager`, the ports it listens on, and the existing `Dockerfile` and `.dockerignore`. Check that it builds and runs on the computer first.
2. **Start from the template** [assets/Dockerfile](assets/Dockerfile), for a Node.js app with pnpm, and adapt the paths, the build command and the port. Keep its parts:
   - two stages: the first builds, the last holds only the runtime, the production dependencies and the build output (CT-1);
   - a base image pinned to an immutable digest, never `latest` or an unqualified mutable tag (CT-2), updated by Renovate; resolve the digest (for example with `docker buildx imagetools inspect node:26-slim --format '{{json .Manifest.Digest}}'`) and replace the placeholder in `assets/Dockerfile`;
   - the manifests and the lock file copied and installed before the source, for the cache (CT-3);
   - a frozen install with the pnpm version of `packageManager` (CT-4): Node.js 25 and later do not ship corepack;
   - `USER node`, or a numeric UID, and `COPY --chown` for the files it writes (CT-6);
   - the exec form, `CMD ["node", "dist/index.js"]` (CT-8).
3. **Keep secrets out of the image** (CT-7, SC-1): never in `ENV`, `ARG` or a copied `.env` file. Pass them when the container starts, as environment variables read by the `configure-runtime-settings` module, or use `RUN --mount=type=secret` at build time.
4. **Copy the strict `.dockerignore`** from [assets/.dockerignore](assets/.dockerignore) to the root, and add the project's local files, such as other build output (CT-5).
5. **Check** the Dockerfile and the image:

   ```sh
   docker build -t app:check .
   docker run --rm --entrypoint id app:check
   hadolint Dockerfile
   trivy image --severity HIGH,CRITICAL app:check
   ```

   The build succeeds, `id` does not print `uid=0`, and Hadolint and Trivy report no problems (CT-9). Name the tools that are not installed, and the checks that did not run. Stop the container with `docker stop` and check that it exits at once, not after the 10-second timeout (CT-8).
