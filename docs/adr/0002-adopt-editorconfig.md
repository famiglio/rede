# ADR 0002: Adopt a repository `.editorconfig` file

- **Status:** Proposed
- **Date:** 2026-12-08
- **Issue:** [#3](https://github.com/famiglio/rede-new/issues/3)
- **Related:** [ADR 0001: Adopt a repository `.gitattributes` file](0001-adopt-gitattributes.md)

## Context

The repository will hold a JavaScript/TypeScript workspace managed with pnpm and Python code managed with uv. Other languages (Rust, Go, shell, Docker) may follow. Contributors use different editors and IDEs on Linux, macOS, Windows, and WSL.

Without a shared editor configuration, each editor applies its own defaults:

- **Indentation.** One editor inserts tabs, another 4 spaces, another 2 spaces. Mixed indentation produces noisy diffs and can break whitespace-sensitive files such as YAML, Python, and Makefiles.
- **Whitespace at line ends and file ends.** Some editors strip trailing whitespace and add a final newline; others do not. Each save by a different person can change lines nobody meant to edit.
- **Charset and line endings.** A file saved as UTF-16 or with CRLF endings shows as a full rewrite in the diff and can break tools.
- **Formatter conflicts.** Prettier, Ruff, rustfmt, and gofmt fix these issues at format time, but only for the files they handle, and only when they run. Between runs, the editor decides.

[EditorConfig](https://editorconfig.org) is a small file format that most editors read natively (VS Code via an extension, JetBrains IDEs, Vim/Neovim, Emacs, Sublime Text, GitHub's web editor). Many formatters, including Prettier, read it as well.

ADR 0001 sets line endings at the Git level. EditorConfig sets them at the editor level, so files are correct before they reach Git.

## Decision

Add a `.editorconfig` file at the repository root with `root=true`, so editors ignore any `.editorconfig` in parent directories.

### 1. Global defaults

```ini
[*]
charset=utf-8
end_of_line=lf
insert_final_newline=true
trim_trailing_whitespace=true
indent_style=space
indent_size=2
```

- UTF-8 and LF match `.gitattributes` (`* text=auto eol=lf`).
- A final newline is required by POSIX tools and avoids `\ No newline at end of file` in diffs.
- Trailing whitespace is removed on save.
- 2 spaces is the common default in the JavaScript, TypeScript, JSON, YAML, and web ecosystems.

### 2. Per-language overrides that follow each formatter

| Files                                                        | Indent   | Max line length | Source                                       |
| ------------------------------------------------------------ | -------- | --------------- | -------------------------------------------- |
| JS/TS (`js`, `jsx`, `ts`, `tsx`, `mjs`, `cjs`, `mts`, `cts`) | 2 spaces | 80              | Prettier default                             |
| Python (`py`, `pyi`)                                         | 4 spaces | 88              | PEP 8, Ruff/Black default                    |
| Rust (`rs`)                                                  | 4 spaces | 100             | rustfmt default                              |
| TOML                                                         | 2 spaces | 100             | Common for `pyproject.toml` and `Cargo.toml` |
| Go (`go`)                                                    | tab      | none            | gofmt                                        |
| PowerShell (`ps1`, `psm1`, `psd1`)                           | 4 spaces | none            | PowerShell style guide                       |
| Dockerfile, Containerfile                                    | 4 spaces | none            | Common convention for continuation lines     |
| Makefile, `GNUmakefile`, `*.mk`                              | tab      | none            | Required by `make`                           |

Sections that repeat the global defaults (web frameworks, stylesheets, JSON, YAML, `.*rc`, XML/SVG, shell) are kept on purpose. They document the intended style for each file type, and they keep it stable if the global default changes later.

The formatter stays the source of truth. If a formatter's configuration changes (for example, Ruff's `line-length`), update the matching EditorConfig section in the same change.

### 3. Keep trailing whitespace where it has meaning

```ini
[*.{md,mdx}]
trim_trailing_whitespace=false

[*.{diff,patch}]
trim_trailing_whitespace=false
insert_final_newline=false
```

- In Markdown, two trailing spaces create a hard line break.
- In patch files, trailing whitespace and the presence or absence of a final newline are part of the content. Changing them breaks the patch.

### 4. CRLF for Windows batch scripts

```ini
[*.{bat,cmd}]
end_of_line=crlf
```

This matches the `*.bat` and `*.cmd` rules in `.gitattributes`. Without it, an editor would save batch files with LF, and Git would convert them on the next checkout, so the working copy and the editor would disagree.

## Consequences

### Positive

- The same indentation, charset, and whitespace rules in every editor, with no per-user setup in most editors.
- Fewer whitespace-only changes in diffs and pull requests.
- Editors and formatters agree, so formatting on save does not undo what the editor typed.
- Works together with `.gitattributes`: the editor writes LF (or CRLF for batch files), and Git keeps it that way.

### Negative

- Some editors need a plugin (for example, the EditorConfig extension for VS Code). Contributors without it get no enforcement from the editor; formatters and CI still catch most issues.
- EditorConfig does not enforce anything by itself. A file can still be committed with the wrong style. Enforcement in CI (for example, `editorconfig-checker` or formatter checks) is a separate decision.
- `max_line_length` is only a hint. Many editors show it as a ruler and do not wrap or reject long lines.
- The rules must be kept in sync with formatter configuration by hand.

### Neutral

- The repository has no source files yet, so no existing files need reformatting.

## Verification

Check which settings apply to a file:

```sh
npx editorconfig path/to/file
```

Check the whole repository against the rules:

```sh
npx editorconfig-checker
```

## Alternatives considered

- **Rely on each contributor's editor settings.** Rejected. Settings are local, differ between editors, and cannot be reviewed.
- **Commit editor-specific settings (for example, `.vscode/settings.json`).** Rejected as the main mechanism. It covers only one editor. Editor-specific files can still be added later for things EditorConfig cannot express.
- **Rely only on formatters.** Rejected as the only mechanism. Formatters run at save or commit time and do not cover every file type (for example, Makefiles, batch files, or plain text). EditorConfig covers every file and works while typing.

## References

- [EditorConfig specification](https://spec.editorconfig.org)
- [EditorConfig: supported editors](https://editorconfig.org/#pre-installed)
- [Prettier: EditorConfig support](https://prettier.io/docs/configuration#editorconfig)
- [Ruff: line length](https://docs.astral.sh/ruff/settings/#line-length)
- [rustfmt: `max_width`](https://rust-lang.github.io/rustfmt/?search=max_width)
