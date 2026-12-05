---
id: writing-gitattributes
description: 'Store every text file with the same line endings, whatever system people use.'
labels: [tooling, git]
---

# Git attributes

> Store every text file with the same line endings, whatever system people use.

---

## Purpose

Windows ends lines with CRLF, macOS and Linux with LF. Without a shared rule, a file saved on Windows can show every line as changed. A `.gitattributes` file in the repository applies the same rule for everyone.

## Prerequisites

- Your changes are committed or stashed.

## Dependencies

- Git 2.40 or later

---

## Choose the line endings

### Correct way

Commit a `.gitattributes` file at the root of the repository:

```gitattributes
* text=auto eol=lf

*.bat text eol=crlf
*.cmd text eol=crlf

*.png binary
*.jpg binary
*.woff2 binary
*.pdf binary
```

| Rule                  | What it does                                                |
| --------------------- | ----------------------------------------------------------- |
| `* text=auto eol=lf`  | Uses LF line endings for every text file, on every system   |
| `*.bat text eol=crlf` | Keeps CRLF for Windows batch files, which need it to run    |
| `*.png binary`        | Never changes the file, and does not show a text diff of it |

Mark each binary format that the repository holds. Keep SVG files as text, so you can read their diffs.

### Bad way

Relying on each person's `core.autocrlf` setting. Anyone who forgets it can commit CRLF line endings.

## Fix the files already in Git

### Correct way

```bash
git add .gitattributes
git add --renormalize .
git commit -m "chore: normalize line endings"
```

Commit the normalization on its own, so reviewers do not have to look for real changes among thousands of changed lines.

Your local files keep their old line endings until Git writes them again. To update them, run this on a clean working tree. It discards uncommitted changes:

```bash
git rm -r --cached --quiet . && git reset --hard --quiet
```

### Bad way

Adding `.gitattributes` in the same commit as other changes, without `git add --renormalize .`. Files already in Git keep their old line endings until someone edits them.

---

## Examples

See what Git stores for each file:

```bash
git ls-files --eol
```

```text
i/lf    w/lf    attr/text=auto eol=lf   README.md
i/lf    w/crlf  attr/text eol=crlf      scripts/setup.bat
i/-text w/-text attr/-text              assets/logo.png
```

`i/` is the line ending in Git, `w/` the one in your folder, and `attr/` the rule that applies.

---

## Verification

```bash
git ls-files --eol | grep -E 'i/crlf|i/mixed'
```

The command prints nothing when every text file is stored with LF.

## Troubleshooting

| Problem                                     | Solution                                                                   |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| Every line of a file shows as changed       | Commit `.gitattributes`, then run `git add --renormalize .` and commit.    |
| Local files still have CRLF after the fix   | Refresh the working tree, as in "Fix the files already in Git".            |
| A binary file is corrupted after a checkout | Add a `binary` rule for its extension, and commit the original file again. |

## Related

- [Git settings](./configuring-git.md): Set up Git once on each computer, so it works the same way everywhere.
- [Git commits](./committing-changes.md): Make commits that hold one logical change and are easy to review and revert.
- [Ignored files](./writing-gitignore.md): Keep dependencies, build output, secrets, and logs out of the repository.
- [EditorConfig](./configuring-editorconfig.md): Give everyone the same indentation and line endings in any editor.
