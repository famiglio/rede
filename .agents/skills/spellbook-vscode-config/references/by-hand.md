# Copy by Hand and Troubleshooting

## Copy the Files

Copying replaces the files in `.vscode/`: check that they do not exist first.

On macOS and Linux:

```sh
mkdir -p .vscode
cp node_modules/@famiglio/vscode-config/settings.json .vscode/settings.json
cp node_modules/@famiglio/vscode-config/extensions.json .vscode/extensions.json
```

On Windows (PowerShell):

```powershell
New-Item -ItemType Directory -Force .vscode
Copy-Item node_modules/@famiglio/vscode-config/settings.json .vscode/settings.json
Copy-Item node_modules/@famiglio/vscode-config/extensions.json .vscode/extensions.json
```

## Troubleshooting

| Problem                                          | Fix                                                                             |
| ------------------------------------------------ | ------------------------------------------------------------------------------- |
| Files are not formatted on save                  | Add a Prettier configuration, and install `esbenp.prettier-vscode`.             |
| ESLint reports nothing                           | Install `dbaeumer.vscode-eslint`, and check the **ESLint** output panel.        |
| VS Code reports words that `cspell` accepts      | Point `cSpell.import` to the configuration of the project.                      |
| TypeScript errors differ from `tsc`              | Run **TypeScript: Select TypeScript Version** and choose the workspace version. |
| Imports are reordered, then ESLint reorders them | Keep `"source.organizeImports": "never"` in `editor.codeActionsOnSave`.         |
