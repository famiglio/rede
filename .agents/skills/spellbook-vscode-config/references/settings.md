# Settings

| Group                     | What it does                                                                                                                                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Editor                    | 2-space indentation, LF, UTF-8, a final newline and no trailing whitespace, as in `.editorconfig`. Rulers at 80, 88 and 100.                                                                                                           |
| Prettier                  | The default formatter, on save, only when the project has a Prettier configuration (`prettier.requireConfig`). It also formats `.editorconfig`, shell, TOML, XML and SVG files.                                                        |
| ESLint                    | Fixes on save, for JavaScript, TypeScript, JSON, JSONC, Markdown, CSS and shell files, with the `eslint.config.*` of each package of a monorepo. TypeScript does not organize imports, so it does not undo the import order of ESLint. |
| TypeScript                | The version in `node_modules/typescript`. Auto-imports use the `.js` extension, single quotes and `import type`.                                                                                                                       |
| CSpell                    | Loads `.config/cspell.yaml`, the configuration of the `cspell` command.                                                                                                                                                                |
| Package manager           | pnpm.                                                                                                                                                                                                                                  |
| Git                       | The commit message box warns past 72 characters in the subject and 100 in a line, the limits of Commitlint.                                                                                                                            |
| Markdown                  | Word wrap. Trailing spaces are kept: two of them make a line break.                                                                                                                                                                    |
| Rust, Python, TOML        | rustfmt with Clippy, Ruff with Pylance in `standard` mode, and Prettier for TOML at 100 characters.                                                                                                                                    |
| Next.js                   | The tabs of App Router files show their route, such as `blog/[slug] (page)`.                                                                                                                                                           |
| Explorer, search, watcher | Nests related files, and leaves out `node_modules`, `.turbo`, `dist`, `.next`, `.vercel`, `target`, virtual environments, caches and lock files.                                                                                       |

## Adapt to the Project

| When                                                  | Change                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------- |
| The CSpell configuration is not `.config/cspell.yaml` | `cSpell.import`                                                     |
| The project uses npm, Yarn or Bun                     | `npm.packageManager`                                                |
| The project has no Prettier configuration             | Nothing: `prettier.requireConfig` turns the formatter off.          |
| The project uses another line length                  | `editor.rulers`, with the Prettier `printWidth` and `.editorconfig` |

## Merge by Hand

The files are JSONC: they can hold comments and trailing commas. When the script lists missing settings, copy each one from `node_modules/@famiglio/vscode-config/settings.json` with its comment, into the group of the same name.
