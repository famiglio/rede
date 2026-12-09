# Secure Dependencies

Read this to check a new dependency, or the supply chain of a project.

Every dependency runs with your permissions. Install only what you checked, in the version you checked.

## Steps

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

3. **Wait for new versions** (DP-7). pnpm refuses versions younger than `minimumReleaseAge` (one day by default). Renovate waits longer (see the `configure-renovate` skill).

4. **Audit in CI** (DP-8):

   ```bash
   pnpm audit --audit-level=high
   ```

   It fails on high and critical advisories. Update the package, or write down why the advisory does not apply.

5. **Think before adding a dependency** (DP-1). Prefer Node.js built-ins, such as `fetch`, `node:test`, and `util.parseArgs`. Check how many dependencies the package brings, and whether it is maintained.

6. **Publish with provenance** (see the `publish-package` skill), and keep a `SECURITY.md` in public repositories.

7. **Apply the same steps to Python dependencies managed with uv** (see the `bootstrap-python-project` skill):

   | Step                  | uv                                                                                                                    |
   | --------------------- | --------------------------------------------------------------------------------------------------------------------- |
   | Install from the lock | `uv sync --locked` in CI                                                                                              |
   | Wait for new versions | `exclude-newer = '3 days'` in `[tool.uv]`                                                                             |
   | Audit                 | `uv audit --locked` (DP-8), or `uv export --locked --no-emit-project --format requirements.txt \| uvx pip-audit -r -` |
   | Review the tree       | `uv tree` shows what each package brings                                                                              |
   - **Check who publishes a package** before you add it. A PyPI or npm package with the right name can come from another author than the project. Install from the official repository, pinned to a commit, when the official package is not on the registry.
   - **Prefer wheels.** A package without a wheel runs its build code on install. Inspect `uv.lock` for `[[package]]` entries with an `sdist` and no matching wheel in `wheels` to see which packages would build from source; run `uv sync --locked --no-build --no-cache` (or set `no-build = true` in `[tool.uv]`) to fail if an install would build from source. This flag can still build first-party projects and editable requirements, and their build backends can execute code, so review those backends before running it.

## Verification

```bash
git ls-files | grep -E '\.(exe|dll|so|dylib|node|jar|class|pyc|o|a)$' || echo "No binaries tracked."
pnpm install --frozen-lockfile --offline > /dev/null && echo "Lock file matches."
pnpm audit --audit-level=high
uv audit --locked # in a project with uv.lock
```

The audits exit with code 0.
