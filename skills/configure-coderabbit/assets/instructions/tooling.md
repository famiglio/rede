---
id: tooling
name: Tooling configuration
paths:
  - 'package.json'
  - 'pnpm-workspace.yaml'
  - '.nvmrc'
  - '.python-version'
  - '.editorconfig'
  - '.gitattributes'
  - '.gitignore'
  - '.prettierignore'
  - '*.config.*'
  - '.config/**'
  - '.github/**'
  - '.vscode/**'
  - '.coderabbit.yaml'
  - '.coderabbit/**'
---

Check tooling and CI configuration against the project's adopted standards:

- Runtime pins match across manifests and `.nvmrc` or `.python-version` (RB-4).
- Lint, format, and spelling configs extend `@famiglio/*` packages without
  unexplained local overrides (QC-3).
- Pre-commit hooks run only on staged files and never skip checks (QC-11, QC-12).
- GitHub Actions workflows pin third-party actions to a full 40-character commit
  SHA and grant minimal `permissions` (CI-8, CI-9).
- Renovate keeps a release delay longer than the package manager's and documents
  any pinned exceptions (DP-7, DP-13).
- `.coderabbit.yaml` uses `version: 3` with `inheritance: true` (PR-13) and
  keeps path-scoped rules in `.coderabbit/instructions/` (PR-14).
