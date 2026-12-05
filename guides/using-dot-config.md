---
id: using-dot-config
description: 'Put tool configuration in one folder, so the root of the repository stays short.'
labels: [tooling, quality]
---

# The .config folder

> Put tool configuration in one folder, so the root of the repository stays short.

---

## Purpose

A short root shows the files that people look for first, such as `README.md` and `package.json`. The [dot-config convention](https://dot-config.github.io/) puts tool configuration in `.config/`.

## Prerequisites

- You know which tools the project uses.

## Dependencies

- None

---

## Choose what to move

### Correct way

Move a file only when the tool finds it in `.config/` by itself:

| Tool     | File in `.config/`     |
| -------- | ---------------------- |
| CSpell   | `.config/cspell.yaml`  |
| Lefthook | `.config/lefthook.yml` |

ESLint, Prettier, Commitlint, czg, TypeScript, Vitest, Playwright, and Turborepo look only at the root. Renovate looks at the root or in `.github/`.

### Bad way

Moving `eslint.config.mjs` and adding `--config .config/eslint.config.mjs` to the scripts. The command works, but the editor no longer finds the file.

## Name the files

### Correct way

`.config/<tool>.<ext>`, in lowercase, without a leading dot. Put the tool's other files in `.config/<tool>/`.

### Bad way

- `.config/.cspell.yaml`, with a leading dot.
- `.config/config.yml`, without the tool's name.

---

## Examples

```text
.config/
├── cspell/
│   └── project-words.txt
├── cspell.yaml
└── lefthook.yml
```

In `.config/cspell.yaml`, a dictionary path is relative to `.config/`, but `ignorePaths` is relative to the root:

```yaml
dictionaryDefinitions:
  - name: project-words
    path: './cspell/project-words.txt'

ignorePaths:
  - '.config/cspell/**'
```

---

## Verification

```bash
pnpm exec cspell --no-progress .
pnpm exec lefthook validate
```

Both run with the same results as before the move.

## Troubleshooting

| Problem                                 | Solution                                                      |
| --------------------------------------- | ------------------------------------------------------------- |
| The tool ignores the file in `.config/` | The tool does not support it. Move the file back to the root. |
| CSpell cannot find the dictionary       | Write the dictionary path relative to `.config/`.             |
| VS Code and the command line disagree   | Point the extension to the new file, such as `cSpell.import`. |

## Related

- [Repository hygiene](./auditing-repositories.md): Keep a repository easy to clone, set up, and understand.
- [CSpell](./configuring-cspell.md): Find spelling mistakes in code and documentation.
- [Lefthook](./configuring-lefthook.md): Run checks automatically when you commit.
