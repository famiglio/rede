---
id: configuring-spellbook
description: 'Set up the shared Famiglio configurations in one command.'
labels: [famiglio, tooling]
---

# Spellbook

> Set up the shared Famiglio configurations in one command.

---

## Purpose

`sbx init` installs the spellbook packages and writes their configuration files, so every project checks code, formatting, spelling, and commits the same way.

## Prerequisites

- A project with a `package.json`.

## Dependencies

- Node.js 26 or later
- `@famiglio/sbx` 2 or later, run with `pnpm dlx`

---

## Set up the tools

### Correct way

Run `sbx init` with the tools you need, after a dry run, and review the diff.

### Bad way

Copying configuration files from another project. They miss the packages, and drift from spellbook.

## Keep your configuration

### Correct way

Let `init` merge your files: it adds only what is missing, and keeps your values.

### Bad way

Running `init --force` without reading the diff. It replaces your values with the spellbook ones.

---

## Examples

```bash
pnpm dlx @famiglio/sbx init eslint prettier cspell lefthook --dry-run
pnpm dlx @famiglio/sbx init eslint prettier cspell lefthook
```

---

## Verification

```bash
pnpm dlx @famiglio/sbx init eslint prettier cspell lefthook --dry-run
```

Every file is reported as already up to date.

## Troubleshooting

| Problem                                    | Solution                                                                           |
| ------------------------------------------ | ---------------------------------------------------------------------------------- |
| `init` without tools fails in CI           | Name the tools, or pass `--auto`.                                                  |
| No ESLint file is created                  | The project already configures ESLint in another file, such as `eslint.config.ts`. |
| Prettier cannot find its plugins with pnpm | Run `pnpm install` again after `init`, so pnpm applies the hoist pattern.          |

## Related

- [ESLint](./configuring-eslint.md): Find likely bugs and inconsistent code.
- [Quality checks](./running-quality-checks.md): Run the same checks on your machine that CI runs.
