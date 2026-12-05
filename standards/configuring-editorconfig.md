---
id: configuring-editorconfig
description: 'Give everyone the same indentation and line endings in any editor.'
labels: [tooling, formatting, editor]
---

# EditorConfig

> Give everyone the same indentation and line endings in any editor.

---

## Purpose

An `.editorconfig` file tells every editor how to indent, which line endings to use, and whether to end files with a newline. Then saving a file does not create changes that contain only spaces.

## Prerequisites

- You know which formatter the project uses, such as Prettier.

## Dependencies

- An editor that reads `.editorconfig`. VS Code needs the [EditorConfig extension](https://marketplace.visualstudio.com/items?itemName=EditorConfig.EditorConfig).

---

## Add the file

### Correct way

With the spellbook configs, run:

```bash
pnpm dlx @famiglio/sbx init editorconfig
```

It installs `@famiglio/editorconfig` and copies its file into the project. If you already have an `.editorconfig`, it adds only what is missing.

Without spellbook, start from the example below and remove the languages that you do not use.

### Bad way

Pointing editors to the file in `node_modules`. Editors read `.editorconfig` only from the folders of the project, so it must be a copy.

## Choose the values

### Correct way

| Files                     | Indentation | Line length |
| ------------------------- | ----------- | ----------- |
| Most files                | 2 spaces    |             |
| JavaScript and TypeScript | 2 spaces    | 80          |
| TOML                      | 2 spaces    | 100         |
| Python                    | 4 spaces    | 88          |
| Rust                      | 4 spaces    | 100         |
| `Makefile`                | Tabs        |             |

- Put `root=true` at the top, so editors do not look in parent folders.
- Keep trailing spaces in Markdown, where two of them make a line break.

Prettier reads the indentation, line length, and line endings from `.editorconfig`. Values in the Prettier configuration win.

### Bad way

Setting different values in `.editorconfig` and in the Prettier configuration. The editor and the formatter then undo each other's changes.

---

## Examples

A short `.editorconfig` for a TypeScript project:

```editorconfig
# https://editorconfig.org

root=true

[*]
charset=utf-8
end_of_line=lf
insert_final_newline=true
trim_trailing_whitespace=true
indent_style=space
indent_size=2

[*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}]
max_line_length=80

[*.md]
trim_trailing_whitespace=false

[Makefile]
indent_style=tab
indent_size=4
```

---

## Verification

Open a file, press Tab, and check that the editor inserts two spaces. Then check that formatting changes nothing:

```bash
pnpm exec prettier --check .
```

## Troubleshooting

| Problem                                   | Solution                                                     |
| ----------------------------------------- | ------------------------------------------------------------ |
| VS Code ignores the file                  | Install the EditorConfig extension.                          |
| Files change each time someone saves them | Use the same values in `.editorconfig` and in Prettier.      |
| A Makefile fails with "missing separator" | Indent its recipes with tabs: set `indent_style=tab` for it. |

## Related

- [Git attributes](./writing-gitattributes.md): Store every text file with the same line endings, whatever system people use.
