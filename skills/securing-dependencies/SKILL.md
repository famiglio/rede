---
name: securing-dependencies
description: Protect a pnpm project from malicious or vulnerable dependencies - frozen lock files, allowBuilds, release delays, pnpm audit, fewer dependencies, no committed binaries, and provenance for releases. Use when adding or reviewing dependencies, changing pnpm-workspace.yaml or .npmrc, or setting up CI for a package.
license: MIT
compatibility: Requires pnpm >= 10.
metadata:
  author: famiglio
  category: security
---

# Securing Dependencies

Every dependency runs with your permissions. Install only what you checked, in the version you checked.

## Procedure

1. **Install from the lock file** in CI:

   ```bash
   pnpm install --frozen-lockfile
   ```

   It fails if `package.json` and `pnpm-lock.yaml` disagree.

2. **Allow install scripts one by one,** in `pnpm-workspace.yaml`. pnpm skips the others:

   ```yaml
   allowBuilds:
     lefthook: true
   ```

   Before you add a package, read what its script does.

3. **Wait for new versions.** pnpm refuses versions younger than `minimumReleaseAge` (one day by default). Renovate waits longer (see the `configuring-renovate` skill).

4. **Audit in CI:**

   ```bash
   pnpm audit --audit-level=high
   ```

   It fails on high and critical advisories. Update the package, or write down why the advisory does not apply.

5. **Think before adding a dependency.** Prefer Node.js built-ins, such as `fetch`, `node:test`, and `util.parseArgs`. Check how many dependencies the package brings, and whether it is maintained.

6. **Publish with provenance** (see the `publishing-to-npm` skill), and keep a `SECURITY.md` in public repositories.

## Verification

```bash
git ls-files | grep -E '\.(exe|dll|so|dylib|node|jar|class|pyc|o|a)$' || echo "No binaries tracked."
pnpm install --frozen-lockfile --offline > /dev/null && echo "Lock file matches."
pnpm audit --audit-level=high
```

The audit exits with code 0.
