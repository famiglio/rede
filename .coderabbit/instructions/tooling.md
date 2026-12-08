---
id: tooling
name: Tooling configuration
paths:
  - 'package.json'
  - 'pnpm-workspace.yaml'
  - '.nvmrc'
  - '.editorconfig'
  - '.gitattributes'
  - '.gitignore'
  - '.prettierignore'
  - '*.config.mjs'
  - '.config/**'
  - '.github/**'
  - '.vscode/**'
  - '.coderabbit.yaml'
  - '.coderabbit/**'
---

The tooling follows the ADRs in `docs/adr/` and the `@famiglio/*` packages of
famiglio/spellbook (ADR 0003). Check that:

- A change agrees with the ADR that decided it: `.gitattributes` (ADR 0001),
  `.editorconfig` (ADR 0002), pnpm (ADR 0004) and `.nvmrc` (ADR 0005). A
  change that contradicts an ADR needs a new ADR.
- `engines.node` in `package.json` agrees with `.nvmrc`, and
  `packageManager` matches `devEngines.packageManager`.
- Configs extend the `@famiglio/*` packages instead of copying their rules.
  Flag local overrides that have no comment explaining why.
- Every `@famiglio/*` package is on the same major version, and new entries
  in `minimumReleaseAgeExclude` name an exact version.
- Hooks in `.config/lefthook.yml` stay fast and do not skip checks.
- GitHub Actions pin third-party actions to a full commit SHA and set the
  least `permissions` they need.
- `.coderabbit.yaml` uses the v3 schema: path-specific instructions go in
  `.coderabbit/instructions/`, not in the YAML.
