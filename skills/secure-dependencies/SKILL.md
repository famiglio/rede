---
name: secure-dependencies
description: Protect a pnpm or uv project from malicious or vulnerable dependencies - frozen lock files, allowBuilds, release delays, audits, checked publishers, pinned git sources, fewer dependencies, no committed binaries, and provenance for releases. Use when adding or reviewing dependencies, changing pnpm-workspace.yaml, .npmrc, or pyproject.toml, or setting up CI for a package.
license: MIT
compatibility: Requires pnpm 10 or later, or uv 0.9 or later for Python.
metadata:
  author: famiglio
  category: security
---

# Secure Dependencies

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

3. **Wait for new versions.** pnpm refuses versions younger than `minimumReleaseAge` (one day by default). Renovate waits longer (see the `configure-renovate` skill).

4. **Audit in CI:**

   ```bash
   pnpm audit --audit-level=high
   ```

   It fails on high and critical advisories. Update the package, or write down why the advisory does not apply.

5. **Think before adding a dependency.** Prefer Node.js built-ins, such as `fetch`, `node:test`, and `util.parseArgs`. Check how many dependencies the package brings, and whether it is maintained.

6. **Publish with provenance** (see the `publish-to-npm` skill), and keep a `SECURITY.md` in public repositories.

7. **Apply the same steps to Python dependencies managed with uv** (see the `configure-uv` skill):

   | Step                  | uv                                                          |
   | --------------------- | ----------------------------------------------------------- |
   | Install from the lock | `uv sync --locked` in CI                                    |
   | Wait for new versions | `exclude-newer = '3 days'` in `[tool.uv]`                   |
   | Audit                 | `uv audit --locked`, still experimental, or `uvx pip-audit` |
   | Review the tree       | `uv tree` shows what each package brings                    |
   - **Check who publishes a package** before you add it. A PyPI or npm package with the right name can come from another author than the project. Install from the official repository, pinned to a commit, when the official package is not on the registry.
   - **With pnpm instead of uv** (see the `managing-python-dependencies-with-pnpm` skill), pin every Python package exactly: pnpm applies no release delay to them. Approve builds with `pkg:pypi/` keys in `allowBuilds`.
   - **Prefer wheels.** A package without a wheel runs its build code on install. `uv sync --locked --no-build` lists the packages that would build from source.

## Verification

```bash
git ls-files | grep -E '\.(exe|dll|so|dylib|node|jar|class|pyc|o|a)$' || echo "No binaries tracked."
pnpm install --frozen-lockfile --offline > /dev/null && echo "Lock file matches."
pnpm audit --audit-level=high
uv audit --locked # in a project with uv.lock
```

The audits exit with code 0.
