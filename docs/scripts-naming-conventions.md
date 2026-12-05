---
id: scripts-naming-conventions
description: 'Name scripts in one pattern, so people can guess them.'
labels: [code, naming, npm]
---

# Script names

> Name scripts in one pattern, so people can guess them.

---

## Purpose

You can run a project's scripts without opening `package.json` each time.

## Prerequisites

- The project has a `package.json` file.

## Dependencies

- None

---

## Name a script

### Correct way

Follow `action:target:modifier`, and put the modifier last:

| Modifier | What it means         |
| -------- | --------------------- |
| `check`  | Only reports problems |
| `fix`    | Changes the files     |
| `watch`  | Keeps running         |

Keep the usual names: `build`, `dev`, `start`, and `test`.

### Bad way

- `lint:ts`, because `lint:types` is clearer.
- `spellcheck`, because `lint:spelling` sits next to the other checks.
- `install` or `publish`, which are already package manager commands.

## Name a file in scripts/

### Correct way

Use the same order with hyphens: `build-registry-check.ts`.

### Bad way

`BuildRegistry_check.ts`

---

## Examples

Sort the scripts alphabetically:

```json
{
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "format:check": "prettier --check .",
    "format:fix": "prettier --write .",
    "lint:spelling": "cspell .",
    "test": "vitest run"
  }
}
```

---

## Verification

```bash
pnpm run
```

The list is easy to scan, and related scripts start with the same word.

## Troubleshooting

| Problem                               | Solution                                                     |
| ------------------------------------- | ------------------------------------------------------------ |
| CI fails after you rename a script    | Search the workflows and the other scripts for the old name. |
| Two scripts seem to do the same thing | Check which one changes files, and end its name with `fix`.  |

## Related

- [Quality checks](./quality-checks.md): Run the same checks on your machine that CI runs.
- [File names](./file-naming-conventions.md): Name files in lowercase, with hyphens between words.
