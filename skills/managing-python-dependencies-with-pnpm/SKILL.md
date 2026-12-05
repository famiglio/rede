---
name: managing-python-dependencies-with-pnpm
description: Install the Python dependencies of a project with pnpm 12 next to its npm packages - python.enabled, pnpm add pypi:, pylock.toml, allowBuilds approvals with pkg:pypi/ keys, the interpreter and .python-version, pnpm exec, dependency groups and shared environments - and work around its limits, such as no release delay for Python packages. Use when a Node.js repository needs Python tools, or when pnpm install reports a Python error.
license: MIT
compatibility: Requires pnpm 12.5 or later. Experimental in pnpm 12. Tested with pnpm 12.26.
metadata:
  author: famiglio
  category: tooling
---

# Managing Python Dependencies with pnpm

From pnpm 12.4, one `pnpm install` can also install the Python dependencies of `pyproject.toml`: it resolves them into `pylock.toml`, keeps the wheels in the pnpm store, and links `.venv` to the environment. A Node.js repository that needs a few Python tools then needs no second package manager.

The feature is experimental: its settings and files may change. For a project that is mostly Python, use uv instead (see the `configure-uv` skill).

## Prerequisites

- `pnpm --version` prints 12.5 or later.
- The project has a `pyproject.toml` with the dependencies, and no `.venv` made by another tool: pnpm leaves a `.venv` it did not create alone. Delete it first.

## Procedure

1. **Turn it on** in `pnpm-workspace.yaml`:

   ```yaml
   python:
     enabled: true
   ```

2. **Add packages with the `pypi:` prefix.** pnpm writes them in `pyproject.toml`:

   ```bash
   pnpm add -D pypi:ruff@0.17.6 # the dev group, pinned with ==
   pnpm add pypi:httpx@0.28.1
   pnpm remove pypi:ruff
   ```

3. **Pin every Python package to an exact version.** pnpm applies neither `minimumReleaseAge` nor uv's `exclude-newer` to Python packages: without a pin, an install takes a release published minutes ago.

   Renovate cannot help: it updates `pyproject.toml` but cannot regenerate `pylock.toml`, so its pull requests fail `pnpm install --frozen-lockfile`. Turn off its `pep621` manager, and update the Python packages by hand, in a pull request of their own:

   ```bash
   pnpm outdated
   curl -s https://pypi.org/pypi/<name>/<version>/json | python3 -c "import json, sys; print(json.load(sys.stdin)['urls'][0]['upload_time'])"
   pnpm update --latest pypi:<name>
   ```

   Take a version only when it is at least 3 days old. `pnpm update --latest` writes the new pin in `pyproject.toml` and the new lock in `pylock.toml`.

4. **Approve builds one by one** in `allowBuilds`, with Package URL keys. pnpm refuses build backends, git sources, and source distributions that are not listed, and names the key to add:

   ```yaml
   allowBuilds:
     'pkg:pypi/hatchling': true
     'pkg:pypi/skills-ref': true # a git source
   ```

   Pin git sources to a commit in `[tool.uv.sources]`, which pnpm reads too.

5. **Commit `pylock.toml`, and ignore `.venv` without a trailing slash.** pnpm makes `.venv` a link into its store, and `.venv/` matches only folders:

   ```gitignore
   .venv
   ```

   Keep `pylock.toml` out of Prettier and spelling checks, as other lock files. Remove a `uv.lock` that pnpm now replaces.

6. **Pin the interpreter** in `.python-version`. pnpm uses an installed Python that matches `requires-python`, and downloads one when none fits.

7. **Run the tools through pnpm.** `pnpm run` and `pnpm exec` put `.venv/bin` first on the `PATH`:

   ```json
   "scripts": { "validate:skills": "node scripts/validate-skills.ts" }
   ```

   ```bash
   pnpm exec cz version --project
   ```

   In CI, `pnpm install --frozen-lockfile` installs the Python tools too. No uv or setup-python step is needed.

8. **Choose groups per project** when needed: pnpm installs the `dev` group by default. In a uv workspace, `shared-environment = true` in `[tool.pnpm.python]` gives all members one `.venv`.

## Verification

```bash
pnpm install --frozen-lockfile
pnpm exec python --version
git status --short
```

The install passes, Python has the version of `.python-version`, and Git shows no `.venv`.
