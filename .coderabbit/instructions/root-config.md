---
id: root-config
name: Root Config Reviews
paths:
  - 'package.json'
  - 'pnpm-workspace.yaml'
  - 'turbo.json'
  - '.nvmrc'
  - '.gitignore'
  - '.gitattributes'
  - '.editorconfig'
  - 'README.md'
  - 'LICENSE'
  - 'AGENTS.md'
  - 'CLAUDE.md'
  - 'GEMINI.md'
  - 'CONTRIBUTING.md'
  - 'CODE_OF_CONDUCT.md'
  - 'SECURITY.md'
---

Root configuration files set up the monorepo and affect all packages.

## Files

- `package.json` — Root package with workspace scripts, devDependencies, packageManager
- `pnpm-workspace.yaml` — Workspace packages, catalog
- `turbo.json` — Turborepo pipeline
- `.nvmrc` / `engines` / `packageManager` — Runtime pins (RB-4)
- `.gitignore` / `.gitattributes` — Git baseline (RB-5, RB-6, RB-7, RB-8)
- `.editorconfig` — Editor config (RB-9)
- `README.md` — Project documentation (RB-1)
- `LICENSE` — License (RB-2)
- `AGENTS.md` / `CLAUDE.md` / `GEMINI.md` — Agent instructions (AG-1, AG-5)
- `CONTRIBUTING.md` / `CODE_OF_CONDUCT.md` / `SECURITY.md` — Community files (DOC-17)

## Rules

- **Private root**: Root `package.json` must have `"private": true` (MR-3).
- **Only repo-wide tools**: Root `devDependencies` only for tools that run on the whole repo (MR-3).
- **Package declares own deps**: Each package declares its own dependencies in its `package.json` (MR-4).
- **No cycles**: No package depends on an app, no dependency cycles (MR-6).
- **Same scripts per package**: Every package has `build`, `lint:types`, `test`, etc. (MR-7).
- **Runtime pins**: `.nvmrc`, `engines.node`, `packageManager` must match (RB-4, NP-1).
- **Lock files tracked**: Never ignore `pnpm-lock.yaml` (RB-6).
- **No generated files**: Never track `node_modules/`, `dist/`, `coverage/`, `*.tsbuildinfo`, `*.log`, `.DS_Store` (RB-7).
- **LF line endings**: `.gitattributes` stores text with LF, marks binary (RB-8).
- **EditorConfig**: `root = true`, from `@famiglio/editorconfig` (RB-9).

## High-Risk Changes

- Changing Node.js or pnpm version pins.
- Editing `AGENTS.md` requirements or commands.
