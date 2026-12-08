---
name: spellbook-editorconfig
description: Add, merge and update the .editorconfig of @famiglio/editorconfig, which matches the spellbook Prettier formatting - indentation, line endings and line lengths for JavaScript, TypeScript, JSON, YAML, Markdown, TOML, shell, Rust, Python and Makefiles. Use when the user adds or updates .editorconfig, asks about the indentation of a file type, or the editor and Prettier disagree in a project that uses the spellbook configs.
license: MIT
metadata:
  author: famiglio
  package: '@famiglio/editorconfig'
---

# spellbook EditorConfig

`@famiglio/editorconfig` holds an `.editorconfig` file that matches the formatting of `@famiglio/prettier-config`, so files look the same before and after Prettier formats them. Editors read `.editorconfig` only from the folders of the project, so the file must be copied into it.

## Steps

1. **Install** the package as a dev dependency:

   ```sh
   pnpm add -D @famiglio/editorconfig
   ```

2. **Add the file.** Run [scripts/add-editorconfig.mjs](scripts/add-editorconfig.mjs) from the project root:

   ```sh
   node path/to/spellbook-editorconfig/scripts/add-editorconfig.mjs
   ```

   - Without an `.editorconfig`, it copies the file of the package.
   - With an `.editorconfig`, it merges: it adds the missing sections and properties, and keeps every value of the project.
   - With `--force`, it replaces the file.

3. **Review the result** with `git diff .editorconfig`.
4. **Set up the editor**, if it needs a plugin: see [references/editors.md](references/editors.md).

## Rules

- The copied file belongs to the project: change it as the project needs.
- When you change an indentation, a line length or the line endings, change the matching Prettier options too (`tabWidth`, `printWidth`, `endOfLine`), or the editor and Prettier disagree.
- To get the changes of a new version of the package, run the script again: it merges them.

## References

| File                                | Read it to                                                   |
| ----------------------------------- | ------------------------------------------------------------ |
| [rules.md](references/rules.md)     | Look up the indentation and line length of each file type.   |
| [editors.md](references/editors.md) | Set up VS Code and other editors, and copy the file by hand. |
