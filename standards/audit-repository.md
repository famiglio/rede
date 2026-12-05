---
id: audit-repository
description: 'Keep a repository easy to clone, set up, and understand.'
labels: [workflow, quality]
---

# Repository hygiene

> Keep a repository easy to clone, set up, and understand.

---

## Purpose

A new person can clone the repository, install it, and run its checks from the README alone.

## Prerequisites

- You can change the repository.

## Dependencies

- Git 2.40 or later

---

## Keep the baseline files

### Correct way

| File             | Standard                                    |
| ---------------- | ------------------------------------------- |
| `README.md`      | Purpose, setup, and checks                  |
| `LICENSE`        |                                             |
| `.gitignore`     | [Ignored files](./create-gitignore.md)      |
| `.gitattributes` | [Git attributes](./create-gitattributes.md) |
| `.editorconfig`  | [EditorConfig](./configure-editorconfig.md) |

Pin the Node.js and pnpm versions with `.nvmrc`, `engines`, and `packageManager`.

### Bad way

A README that says "install the dependencies", without the commands or the versions.

## Keep the root tidy

### Correct way

Put tool configuration in `.config/` when the tool reads it from there (see [The .config folder](./use-dot-config.md)).

### Bad way

Committing `node_modules/`, `dist/`, logs, or `.DS_Store`.

---

## Examples

A setup section for the README:

````markdown
## Setup

```bash
nvm use
corepack enable
pnpm install
pnpm lint:check
```
````

---

## Verification

```bash
git ls-files | grep -E '(^|/)(node_modules|dist|coverage)/|\.log$' || echo "Clean."
```

## Troubleshooting

| Problem                              | Solution                                                        |
| ------------------------------------ | --------------------------------------------------------------- |
| A build folder is tracked            | Add it to `.gitignore`, then run `git rm -r --cached <folder>`. |
| The setup works only on one computer | Pin the versions, and follow the README on a fresh clone.       |

## Related

- [The .config folder](./use-dot-config.md): Put tool configuration in one folder, so the root of the repository stays short.
- [Ignored files](./create-gitignore.md): Keep dependencies, build output, secrets, and logs out of the repository.
- [Git attributes](./create-gitattributes.md): Store every text file with the same line endings, whatever system people use.
- [EditorConfig](./configure-editorconfig.md): Give everyone the same indentation and line endings in any editor.
