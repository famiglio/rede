---
id: bootstrapping-node-projects
description: 'Start every Node.js project with the same tools and checks.'
labels: [famiglio, tooling, typescript, quality]
---

# New Node.js projects

> Start every Node.js project with the same tools and checks.

---

## Purpose

When every project uses pnpm, strict TypeScript, the spellbook configurations, Vitest, and the same script names, people and agents can move between projects without learning a new setup. The checks also catch problems from the first commit, when they are cheap to fix.

## Prerequisites

- Node.js and pnpm are installed.

## Dependencies

- pnpm
- The spellbook configurations, installed by `@famiglio/sbx`
- TypeScript and Vitest

---

## Set up the tools

### Correct way

Pin Node.js in `.nvmrc`, run `pnpm dlx @famiglio/sbx init --auto` after a dry run, then add [TypeScript](./configuring-typescript.md) and [Vitest](./testing-with-vitest.md).

### Bad way

Copying the configuration files from another project by hand. They miss the updates of the shared packages.

## Name the scripts

### Correct way

Use the same names in every project, such as `lint:check`, `lint:fix`, `lint:types`, `test`, and `build`, so CI and agents run the same commands everywhere.

### Bad way

Names that change from project to project, such as `check`, `verify`, and `ci`, for the same checks.

---

## Examples

```bash
git init
node --version | sed 's/^v//' > .nvmrc
pnpm init
pnpm dlx @famiglio/sbx init --auto --dry-run
pnpm dlx @famiglio/sbx init --auto
```

---

## Verification

```bash
pnpm install --frozen-lockfile
pnpm lint:check
pnpm test
```

Every command passes.

## Troubleshooting

| Problem                                | Solution                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| `sbx init` keeps an old config file    | It keeps existing files. Merge them by hand, or run it again with `--force`. |
| The Git hooks do not run               | Run `pnpm install`, which runs `lefthook install` from `prepare`.            |
| `pnpm install --frozen-lockfile` fails | Run `pnpm install`, and commit `pnpm-lock.yaml`.                             |

## Related

- [Monorepo structure](./structuring-monorepos.md): Give every package of a monorepo the same shape, and keep the root for shared tools.
- [Spellbook](./configuring-spellbook.md): Set up the shared Famiglio configurations in one command.
- [TypeScript](./configuring-typescript.md): Use strict settings, and separate checking, building, and testing.
- [New Python projects](./bootstrapping-python-projects.md): Start every Python project with the same tools and checks.
