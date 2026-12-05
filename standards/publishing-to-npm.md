---
id: publishing-to-npm
description: 'Check an npm package before you publish it, and publish it safely.'
labels: [release, npm]
---

# Releasing to npm

> Check an npm package before you publish it, and publish it safely.

---

## Purpose

You cannot fully undo an npm release, so find the problems before it is public.

## Prerequisites

- `main` is clean and up to date, and CI passes.
- `package.json` has `files`, `exports`, `license`, and `repository`.
- A public scoped package also has `"publishConfig": { "access": "public" }`.

## Dependencies

- Git 2.40 or later
- npm
- pnpm, if the package uses `workspace:` or `catalog:` versions

---

## Check the package

### Correct way

See what it will contain with `pnpm pack --dry-run`. Look for secrets, coverage reports, and internal documents.

### Bad way

Publishing first and reading the file list later.

## Prepare the release

### Correct way

Change the version and the changelog in a pull request. After the merge, tag the release commit on `main`.

### Bad way

Pushing the release commit straight to a protected `main`.

## Publish

### Correct way

- Publish from CI with [trusted publishing](https://docs.npmjs.com/trusted-publishers), so you do not need a long-lived token.
- In a pnpm workspace, use `pnpm publish`.
- Give a prerelease its own tag, such as `--tag next`.

### Bad way

- Using `npm publish` in a pnpm workspace. It leaves `workspace:` versions in the package, which then does not install.
- Publishing a prerelease without a tag, so everyone gets it.

---

## Examples

```bash
pnpm pack --dry-run
git tag -a v1.4.0 -m "Release v1.4.0"
git push origin v1.4.0
pnpm publish --provenance
```

---

## Verification

```bash
npm view my-package version
npm view my-package dist-tags
```

## Troubleshooting

| Problem                                     | Solution                                                        |
| ------------------------------------------- | --------------------------------------------------------------- |
| The installed package says `workspace:*`    | It was published with npm. Publish a new version with pnpm.     |
| `402 Payment Required` for a scoped package | Add `"publishConfig": { "access": "public" }`.                  |
| Everyone got a prerelease                   | Move `latest` back: `npm dist-tag add my-package@1.3.0 latest`. |

## Related

- [Changesets](./versioning-with-changesets.md): Write release notes in each pull request, and let Changesets update the versions.
- [Versions and changelogs](./versioning-releases.md): Choose version numbers and write changelogs that tell people if an update is safe.
