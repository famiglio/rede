# Publish to npm

Read this to publish a package to npm.

An npm release cannot be fully undone, so find the problems before it is public. **Never publish, tag, or push a release without a person's approval** (RL-15).

## Before you start

- `main` is up to date, the working tree is clean, and CI passes on the release commit.
- `package.json` has `files`, `exports`, `license`, and `repository`. A public scoped package also has `"publishConfig": { "access": "public" }`.

## Steps

1. **Build and check in `prepack`,** so every tarball holds fresh files:

   ```json
   "prepack": "pnpm run build"
   ```

2. **Look at the tarball before publishing** (RL-10):

   ```bash
   pnpm pack --dry-run
   ```

   It must hold only what users need. No `coverage/`, `*.tsbuildinfo`, `.env*`, tests, or internal documents.

3. **Bump the version and the changelog in a pull request.** `main` accepts only pull requests, so the release commit, such as `chore(release): 1.4.0`, goes through one. With Changesets, run `changeset version` on a branch (see the `prepare-release` skill).

4. **After the merge, a person tags the release commit** on `main` (RL-9):

   ```bash
   git switch main && git pull
   git tag -a v1.4.0 -m "Release v1.4.0"
   git push origin v1.4.0
   ```

5. **Publish from CI with trusted publishing** and provenance, which needs no long-lived token (RL-11). On npm, add the repository and the workflow as the package's trusted publisher. The job needs `permissions: { id-token: write }`:

   ```bash
   pnpm publish --provenance
   ```

   - Use `pnpm publish` in a pnpm workspace (RL-13). `npm publish` leaves `workspace:` and `catalog:` versions in the package, which then does not install.
   - Publish a prerelease with its own tag, such as `--tag next`, so `latest` users do not get it (RL-12).

## Verification

```bash
npm view "<package>" version
npm view "<package>" dist-tags
```

The version matches the tag, `latest` points to the stable version, and the package installs in an empty folder.
