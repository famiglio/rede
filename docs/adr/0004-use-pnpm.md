# ADR 0004: Use pnpm as the JavaScript package manager

- **Status:** Proposed
- **Date:** 2026-12-08
- **Issue:** [#9](https://github.com/famiglio/rede-new/issues/9)
- **Related:** [ADR 0001: `.gitattributes`](0001-adopt-gitattributes.md), [ADR 0003: spellbook agent skills](0003-adopt-spellbook-skills.md)

## Context

The repository needs a JavaScript package manager before any tooling or code can be added. The choice affects every contributor, every CI run, and every agent, and is expensive to change later: it decides the lock file format, the layout of `node_modules`, and which commands appear in scripts and docs.

Requirements:

- **Single package.** The repository is one JavaScript project, not a monorepo, next to Python code managed with uv.
- **Correctness.** Code must not import a package that it does not declare. Such "phantom" dependencies work locally and then break in production or after an unrelated upgrade.
- **Speed and disk use** for local installs, CI, and agent sandboxes.
- **Supply-chain safety.** Dependency install scripts are a common attack path.
- **Reproducibility.** Every machine must use the same package manager version and resolve the same dependency tree.
- **Fit with the famiglio tooling.** The [famiglio/spellbook](https://github.com/famiglio/spellbook) packages and skills (ADR 0003) are built and documented with pnpm. They use `workspace:*` and `catalog:` dependencies, and the Prettier skill depends on pnpm's `publicHoistPattern`.

## Decision

Use **pnpm** as the only JavaScript package manager, pinned to **12.26.0**, with **Node.js 26 or later**.

### 1. Pin the version in `package.json`

```json
{
  "devEngines": {
    "packageManager": {
      "name": "pnpm",
      "version": "12.26.0",
      "onFail": "download"
    }
  },
  "packageManager": "pnpm@12.26.0",
  "engines": { "node": ">=26" }
}
```

- `devEngines.packageManager` with `onFail: "download"` lets pnpm switch to the pinned version when a contributor runs a different one. The pinned version is recorded in `pnpm-lock.yaml`.
- `packageManager` is the field other tools read (for example, Corepack and CI setup actions).
- `engines.node` matches famiglio/spellbook.

### 2. Keep pnpm settings in `pnpm-workspace.yaml`

The repository is a single package, so `pnpm-workspace.yaml` has no `packages` list and no `catalog`. The file stays because pnpm reads its settings from it (for example, `publicHoistPattern` or `allowBuilds`). Settings go in this file, not in `.npmrc`.

If the repository later becomes a monorepo, adding `packages` globs and a `catalog` to this file is a new decision with its own ADR.

### 3. Commit the lock file

`pnpm-lock.yaml` is committed. CI installs with `pnpm install --frozen-lockfile`, which fails if the lock file does not match `package.json`. ADR 0001 already hides its diffs and marks it as generated.

### 4. pnpm only

Contributors and agents do not run `npm install`, `yarn` or `bun install` in this repository, and no other lock file is committed. Running `npm`, `npx` or `bunx` to execute a one-off tool is fine; installing dependencies is not.

## Why pnpm

|                                                            | pnpm                                        | npm       | Yarn (Berry)                                               | Bun                                | Deno                   |
| ---------------------------------------------------------- | ------------------------------------------- | --------- | ---------------------------------------------------------- | ---------------------------------- | ---------------------- |
| Strict `node_modules` by default (no phantom dependencies) | Yes                                         | No (flat) | Only with Plug'n'Play, which needs editor and tool support | Depends on linker and project type | Different module model |
| Packages stored once and linked into projects              | Yes (content-addressable store, hard links) | No        | Yes with Plug'n'Play                                       | Global cache                       | Global cache           |
| Dependency build scripts need an allow list                | Yes                                         | No        | No (opt-out setting)                                       | Yes                                | Yes                    |
| Used by famiglio/spellbook                                 | Yes                                         | No        | No                                                         | No                                 | No                     |

Details of other package managers change between releases. Check the current docs before revisiting this decision.

The main reasons:

1. **Strictness.** pnpm's `node_modules` links each package's own dependencies only, so an undeclared import fails right away instead of in production.
2. **Speed and disk use.** Packages are stored once in a content-addressable store and hard-linked into each project. Repeated installs in CI, worktrees and agent sandboxes are fast and small.
3. **Room to grow.** If the repository becomes a monorepo, pnpm workspaces, catalogs and `--filter` cover it without changing package manager.
4. **Safety.** pnpm does not run dependency build scripts unless they are allowed in `pnpm-workspace.yaml`, which turns new install scripts into a reviewed change.
5. **Consistency with famiglio.** The spellbook packages, configs and skills assume pnpm. Using the same tool avoids translating their instructions.

## Consequences

### Positive

- Undeclared dependencies fail early.
- Fast, reproducible installs, with the pnpm version pinned for everyone.
- One place for package manager settings (`pnpm-workspace.yaml`).
- The spellbook skills and packages work as documented.

### Negative

- Contributors must have pnpm available (for example, via the standalone installer, `npm install -g pnpm`, or Corepack where it is still shipped). Once one pnpm is installed, `devEngines` provides the pinned version.
- Some tools still assume a flat `node_modules` (for example, some Prettier and ESLint plugins). They need a `publicHoistPattern` entry, which the spellbook Prettier skill handles.
- New dependencies with install scripts fail to build until they are listed under `allowBuilds`.
- Documentation and examples written for npm or Yarn must be translated (`npm run` → `pnpm run`, `npx` → `pnpm dlx` or `pnpm exec`).

### Neutral

- The repository has no dependencies yet. `pnpm-workspace.yaml` holds only a comment until the first setting is needed.
- Python dependencies are managed separately with uv. This ADR covers only JavaScript.

## Alternatives considered

- **npm.** Rejected. It ships with Node.js and needs no install, but its flat `node_modules` allows phantom dependencies, and it runs install scripts by default.
- **Yarn (Berry).** Rejected. Plug'n'Play is strict and fast but needs editor SDKs and breaks tools that read `node_modules` directly. With the `node-modules` linker it loses most of its advantage over pnpm. It is also not used by the famiglio tooling.
- **Bun.** Rejected as the package manager. It installs fast and supports workspaces, but it is younger, its compatibility with Node.js tooling is still catching up, and it is not used by the famiglio tooling. Bun as a runtime is a separate decision.
- **Deno.** Rejected. It is a runtime with its own module and workspace model, not a drop-in package manager for a Node.js project.

## References

- [pnpm: motivation](https://pnpm.io/motivation)
- [pnpm: settings (`pnpm-workspace.yaml`)](https://pnpm.io/settings)
- [famiglio/spellbook `package.json` and `pnpm-workspace.yaml`](https://github.com/famiglio/spellbook)
