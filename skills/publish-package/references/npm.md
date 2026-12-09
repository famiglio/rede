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

4. **Configure the publish workflow and trusted publisher** before tagging (RL-11, CI-7). On npm, add the repository, the workflow file name (`publish-npm.yml`), and the `npm` environment as the package's trusted publisher. Protect the `npm` environment in GitHub with required reviewers (CI-14), and merge the workflow to `main`:

   ```yaml
   name: Publish to npm

   on:
     push:
       tags: ['v*']

   permissions: {}

   jobs:
     publish:
       name: Publish to npm
       runs-on: ubuntu-latest
       timeout-minutes: 10
       environment: npm
       permissions:
         contents: read
         id-token: write
       steps:
         - uses: actions/checkout@<commit SHA> # vX.Y.Z
           with:
             persist-credentials: false
         - uses: pnpm/action-setup@<commit SHA> # vX.Y.Z
         - uses: actions/setup-node@<commit SHA> # vX.Y.Z
           with:
             node-version-file: .nvmrc
             cache: pnpm
         - run: pnpm install --frozen-lockfile
         - env:
             GITHUB_REF_NAME: ${{ github.ref_name }}
           run: |
             version_without_build=${GITHUB_REF_NAME%%+*}
             if [[ "$version_without_build" == *-* ]]; then
               dist_tag=next
             else
               dist_tag=latest
             fi
             pnpm publish --provenance --no-git-checks --tag "$dist_tag"
   ```

   - Use `pnpm publish` in a pnpm workspace (RL-13). `npm publish` leaves `workspace:` and `catalog:` versions in the package, which then does not install.
   - Publish a prerelease with its own tag, such as `--tag next`, so `latest` users do not get it (RL-12).

5. **After the release pull request and publish workflow are merged and registry settings are ready, a person tags the release commit** on `main` and approves the `npm` environment (RL-9, RL-15):

   ```bash
   git fetch origin
   pr_number=<pr-number>
   merge_sha=$(gh pr view "$pr_number" --json mergeCommit --jq .mergeCommit.oid)
   release_version=<selected-version>
   test -n "$merge_sha" &&
     git tag -a "v$release_version" "$merge_sha" -m "Release v$release_version" &&
     git push origin "v$release_version"
   ```

## Verification

```bash
npm view "<package>" version
npm view "<package>" dist-tags
```

The version matches the tag, `latest` points to the stable version, and the package installs in an empty folder.
