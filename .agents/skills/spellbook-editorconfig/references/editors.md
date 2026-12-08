# Editors

## VS Code

VS Code needs the EditorConfig extension, `editorconfig.editorconfig`. Recommend it in `.vscode/extensions.json`; `@famiglio/vscode-config` already does.

## Other Editors

JetBrains IDEs, Visual Studio, Neovim 0.9 and later, and most other editors read `.editorconfig` without a plugin.

## Copy the File by Hand

Without Node.js, copy the file of the package. It replaces an existing `.editorconfig`.

On macOS and Linux:

```sh
cp node_modules/@famiglio/editorconfig/.editorconfig .editorconfig
```

On Windows (PowerShell):

```powershell
Copy-Item node_modules/@famiglio/editorconfig/.editorconfig .editorconfig
```

## Use the File From the Package

Tools that resolve files from packages can read it as `@famiglio/editorconfig/.editorconfig` or `@famiglio/editorconfig/editorconfig`.

## Formatting

`@famiglio/prettier-config` formats `.editorconfig` with the INI parser of `prettier-plugin-ini`, so the file may lose the spaces around `=` when Prettier formats it.
