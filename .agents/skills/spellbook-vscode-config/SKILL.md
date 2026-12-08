---
name: spellbook-vscode-config
description: Add and update the VS Code settings and extension recommendations of @famiglio/vscode-config, which make VS Code lint, format and spell-check files as the spellbook tools do - ESLint, Prettier, CSpell, Commitlint, TypeScript, and optionally Python, Rust, TOML, shell and Turborepo. Use when the user creates or changes .vscode/settings.json or .vscode/extensions.json, or VS Code formats or reports problems differently from the command line in a project that uses the spellbook configs.
license: MIT
metadata:
  author: famiglio
  package: '@famiglio/vscode-config'
---

# spellbook VS Code

`@famiglio/vscode-config` holds a `settings.json` and an `extensions.json` for the `.vscode/` folder. VS Code cannot extend settings from a package, so the files are copied into the project, and they belong to it.

## Steps

1. **Install** the package as a dev dependency:

   ```sh
   pnpm add -D @famiglio/vscode-config
   ```

2. **Add the files.** Run [scripts/add-vscode-config.mjs](scripts/add-vscode-config.mjs) from the project root:

   ```sh
   node path/to/spellbook-vscode-config/scripts/add-vscode-config.mjs
   ```

   - It copies each file that `.vscode/` does not have.
   - It keeps an existing file and lists the settings and recommendations that it lacks. Add the ones the project needs by hand, so its comments stay.
   - With `--force`, it replaces the existing files. Ask the user first.

3. **Uncomment the extensions** the project needs at the top of `.vscode/extensions.json`: Python, Rust, TOML, shell scripts or Turborepo. See [references/extensions.md](references/extensions.md).
4. **Adapt the settings** to the project: see [references/settings.md](references/settings.md).
5. **Reload VS Code.** It offers to install the recommended extensions, and asks whether to use the workspace TypeScript version: choose **Allow**.

## Rules

- Never overwrite the `.vscode/` files of the user without asking.
- Keep the settings of languages the project does not use: they do nothing without their files.
- Remove a recommendation only when the user asks.

## References

| File                                      | Read it to                                                              |
| ----------------------------------------- | ----------------------------------------------------------------------- |
| [settings.md](references/settings.md)     | Learn what each group of settings does, and adapt them to the project.  |
| [extensions.md](references/extensions.md) | Choose the extensions, including the commented ones.                    |
| [by-hand.md](references/by-hand.md)       | Copy the files without Node.js, and fix editor and command differences. |
