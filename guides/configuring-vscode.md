---
id: configuring-vscode
description: 'Share the same editor settings with everyone on the project.'
labels: [tooling, editor]
---

# VS Code

> Share the same editor settings with everyone on the project.

---

## Purpose

Everyone gets the same formatting, fixes, and errors, and the editor agrees with the checks in CI. `@famiglio/vscode-config` has settings that match the other Famiglio packages.

## Prerequisites

- The project uses Prettier, ESLint, CSpell, or TypeScript.

## Dependencies

- VS Code, or an editor that reads `.vscode/`
- Optional: `@famiglio/vscode-config`

---

## Add the settings

### Correct way

With the spellbook configs:

```bash
pnpm dlx @famiglio/sbx init vscode
```

It merges the shared settings into your `.vscode/` files. Then reopen the project: VS Code offers to install the recommended extensions, and asks whether to use the project's TypeScript. Choose **Allow**.

### Bad way

Copying the files over your own `.vscode/` folder. Your settings are lost.

## Choose the settings

### Correct way

- Format on save with Prettier.
- Fix ESLint problems on save, and turn off "organize imports", because ESLint sorts them.
- Use the project's version of TypeScript.

### Bad way

Committing personal choices, such as themes and fonts.

## Suggest extensions

### Correct way

List the ones that the project needs in `.vscode/extensions.json`.

### Bad way

Suggesting every extension you use.

---

## Examples

`.vscode/settings.json`:

```jsonc
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.organizeImports": "never",
  },
  "js/ts.tsdk.path": "node_modules/typescript/lib",
  "cSpell.import": ["${workspaceFolder}/.config/cspell.yaml"],
}
```

`.vscode/extensions.json`:

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "editorconfig.editorconfig",
    "esbenp.prettier-vscode",
    "streetsidesoftware.code-spell-checker"
  ]
}
```

---

## Verification

Open a file, break its formatting, and save it. VS Code must fix it.

## Troubleshooting

| Problem                                 | Solution                                                          |
| --------------------------------------- | ----------------------------------------------------------------- |
| Nothing happens when you save           | Install the suggested extensions, and the project's dependencies. |
| Imports change order each time you save | Set `source.organizeImports` to `never`.                          |

## Related

- [EditorConfig](./configuring-editorconfig.md): Give everyone the same indentation and line endings in any editor.
- [Prettier](./configuring-prettier.md): Format your files automatically.
- [ESLint](./configuring-eslint.md): Find likely bugs and inconsistent code.

<!-- cspell:ignore dbaeumer esbenp -->
