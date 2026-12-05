---
name: publishing-to-npm
description: Check, pack, and publish an npm package safely - package.json fields, tarball contents, pnpm publish for workspace and catalog versions, release pull requests on a protected main, tags, trusted publishing with provenance, and dist-tags for prereleases. Use when preparing or reviewing an npm release.
license: MIT
compatibility: 'Requires git >= 2.40, npm, and pnpm when the package uses workspace: or catalog: versions.'
metadata:
  author: famiglio
  category: release
---

# Publishing to npm

An npm release cannot be fully undone, so find the problems before it is public. **Never publish, tag, or push a release without the user's explicit approval.**

## Prerequisites

- `main` is up to date, the working tree is clean, and CI passes on the release commit.
- `package.json` has `files`, `exports`, `license`, and `repository`. A public scoped package also has `"publishConfig": { "access": "public" }`.

## Procedure

1. **Build and check in `prepack`,** so every tarball holds fresh files:

   ```json
   "prepack": "pnpm run build"
   ```

2. **Look at the tarball before publishing:**

   ```bash
   pnpm pack --dry-run
   ```

   It must hold only what users need. No `coverage/`, `*.tsbuildinfo`, `.env*`, tests, or internal documents.

3. **Bump the version and the changelog in a pull request.** `main` accepts only pull requests, so the release commit, such as `chore(release): 1.4.0`, goes through one. With Changesets, run `changeset version` on a branch (see the `versioning-with-changesets` skill).

4. **After the merge, tag the release commit** on `main`:

   ```bash
   git switch main && git pull
   git tag -a v1.4.0 -m "Release v1.4.0"
   git push origin v1.4.0
   ```

5. **Publish from CI with trusted publishing**, which needs no long-lived token. The job needs `permissions: { id-token: write }`:

   ```bash
   pnpm publish --provenance
   ```

   - Use `pnpm publish` in a pnpm workspace. `npm publish` leaves `workspace:` and `catalog:` versions in the package, which then does not install.
   - Publish a prerelease with its own tag, such as `--tag next`, so `latest` users do not get it.

## Verification

```bash
npm view < package > version
npm view < package > dist-tags
```

The version matches the tag, `latest` points to the stable version, and the package installs in an empty folder.
