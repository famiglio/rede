---
name: using-dot-config
description: Keep the root of a repository short by moving tool configuration into the .config/ folder, only for tools that find it there by themselves (CSpell, Lefthook), with the naming of the dot-config convention. Use when creating or moving a configuration file, tidying the root, or checking whether a tool supports .config/.
license: MIT
metadata:
  author: famiglio
  category: tooling
---

# The .config Folder

Put tool configuration in `.config/`, as the [dot-config convention](https://dot-config.github.io/) proposes, so the root holds only what people look for first.

## Prerequisites

- Read the root and `.config/`. Change only the files that the task covers.

## Procedure

1. **Check that the tool finds the file in `.config/` by itself.** Tested in the Famiglio stack:

   | Tool                          | Reads `.config/`? | File                                                    |
   | ----------------------------- | ----------------- | ------------------------------------------------------- |
   | CSpell 10                     | Yes               | `.config/cspell.yaml` (also `.json`, `.jsonc`)          |
   | Lefthook 2                    | Yes               | `.config/lefthook.yml` (also `.yaml`, `.toml`, `.json`) |
   | ESLint 10                     | No                | `eslint.config.mjs` at the root                         |
   | Prettier 3                    | No                | `prettier.config.mjs` at the root                       |
   | Commitlint 21, czg 1          | No                | `commitlint.config.mjs`, `cz.config.mjs` at the root    |
   | TypeScript                    | No                | `tsconfig.json` at the root                             |
   | Vitest, Playwright, Turborepo | No                | At the root                                             |
   | Renovate                      | No                | `.github/renovate.json5`                                |

   For another tool, read its documentation, or test it: move the file and run the tool.

2. **Never move a file with a `--config` flag.** The command line then works, but editors, Git hooks, and other tools stop finding the file.

3. **Name the file after the tool:** `.config/<tool>.<ext>`.
   - No leading dot: `.config/cspell.yaml`, not `.config/.cspell.yaml`.
   - Lowercase, kebab-case, always with an extension.
   - No `rc` or `.config` in the name, when the tool allows it.
   - Put the tool's other files in `.config/<tool>/`, such as `.config/cspell/project-words.txt`.

4. **Check the relative paths** in the moved file:
   - In CSpell, a dictionary `path` is relative to `.config/`, such as `./cspell/project-words.txt`. `ignorePaths` globs are relative to the root, such as `.config/cspell/**`.
   - In Lefthook, the commands run from the root, so they do not change.

5. **Update the references:** `package.json` scripts, VS Code settings such as `cSpell.import`, CI workflows, and documents.

6. **Leave at the root** what Git and the runtime read there: `.gitignore`, `.gitattributes`, `.editorconfig`, `.nvmrc`, `.env*`, and `package.json`.

## Verification

```bash
pnpm exec cspell --no-progress .
pnpm exec lefthook validate
git ls-files .config | grep -E '^\.config/\.|[A-Z_ ]' || echo "Names in .config/ are fine."
```

Each tool runs with the same results as before the move.
