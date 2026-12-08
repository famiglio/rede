# ADR 0005: Select the Node.js version with `.nvmrc`

- **Status:** Proposed
- **Date:** 2026-12-08
- **Issue:** [#11](https://github.com/famiglio/rede-new/issues/11)
- **Related:** [ADR 0004: pnpm](0004-use-pnpm.md)

## Context

`package.json` requires Node.js 26 or later:

```json
"engines": { "node": ">=26" }
```

`engines` only states a requirement. It does not install or select a Node.js version. A contributor with an older Node.js finds out only when a command fails, and CI must hard-code a version in each workflow. Agents running in sandboxes face the same problem.

Node version managers and CI setup actions read a version file from the repository root and switch to that version. The most widely supported file is `.nvmrc`.

## Decision

Add `.nvmrc` at the repository root with the Node.js major version only:

```text
26
```

### 1. A major version, not an exact one

`26` resolves to the newest Node.js 26 release available to the tool. It is not a range: tools do not read `>=26` from `.nvmrc`, so the lower bound stays in `engines.node`.

- Patch and minor releases (security fixes included) are picked up without a commit.
- Everyone stays on the same major version, which is what decides language features, native module compatibility and the `@types/node` version.

famiglio/spellbook pins an exact version (`26.14.0`). This repository has no native dependencies and no release artifacts yet, so the stability gain of an exact pin does not outweigh the update churn. We can switch to an exact version later if a patch release breaks the build.

### 2. Roles of the two settings

| Setting                 | Read by                                            | Purpose                                 |
| ----------------------- | -------------------------------------------------- | --------------------------------------- |
| `.nvmrc` → `26`         | nvm, fnm, CI setup actions, other version managers | Which Node.js to install and use        |
| `engines.node` → `>=26` | pnpm, npm, CI checks                               | The minimum Node.js the project accepts |

When the major version changes, update both in the same pull request.

### 3. Use it in CI

CI workflows read the version from the file instead of repeating it, for example with GitHub Actions:

```yaml
- uses: actions/setup-node@v6
  with:
    node-version-file: .nvmrc
```

## Consequences

### Positive

- `nvm use` / `nvm install` (and fnm, with its auto-switch) select the right Node.js without contributors looking it up.
- One source for the Node.js version in CI and local development.
- Patch releases arrive without pull requests.

### Negative

- Two machines can run different patch releases of Node.js 26, depending on when they installed it. A bug that appears in only one patch release can be harder to reproduce.
- Not every tool reads `.nvmrc`. Volta uses the `volta` field in `package.json`. Some version managers (for example, mise or asdf) read `.nvmrc` only when their legacy or idiomatic version file support is turned on.
- The major version is stated in two places (`.nvmrc` and `engines.node`) and must be changed together.

### Neutral

- `.nvmrc` follows ADR 0002's defaults: UTF-8, LF, final newline.

## Alternatives considered

- **Exact version (`26.14.0`), as in famiglio/spellbook.** Rejected for now. Fully reproducible, but each patch release needs a commit. Revisit if a patch release causes a failure.
- **`.node-version`.** Rejected. Read by fnm, nodenv and several CI tools, but not by nvm, the most common version manager.
- **`lts/*` or `node`.** Rejected. These move to a new major version without a commit, which can break the build with no change in the repository.
- **Volta `package.json` field.** Rejected. Supported only by Volta.
- **Only `engines.node`.** Rejected. It checks the version but does not select or install one.

## References

- [nvm: `.nvmrc`](https://github.com/nvm-sh/nvm#nvmrc)
- [fnm: configuration](https://github.com/Schniz/fnm/blob/master/docs/configuration.md)
- [actions/setup-node: `node-version-file`](https://github.com/actions/setup-node#node-version-file)
- [package.json `engines`](https://docs.npmjs.com/cli/configuring-npm/package-json#engines)
