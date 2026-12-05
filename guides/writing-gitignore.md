---
id: writing-gitignore
description: 'Keep dependencies, build output, secrets, and logs out of the repository.'
labels: [tooling, git]
---

# Ignored files

> Keep dependencies, build output, secrets, and logs out of the repository.

---

## Purpose

Some files should never be committed: they are large, the project recreates them, or they hold secrets. A `.gitignore` file at the root of the repository tells Git to leave them out.

## Prerequisites

- You know which tools the project uses, and what they create.

## Dependencies

- Git 2.40 or later

---

## Choose what to ignore

### Correct way

Start from the template for your stack in [github/gitignore](https://github.com/github/gitignore), then make sure it covers:

| Kind of file  | Examples                                 |
| ------------- | ---------------------------------------- |
| Dependencies  | `node_modules/`, `.venv/`                |
| Build output  | `dist/`, `build/`, `.next/`              |
| Caches        | `.turbo/`, `coverage/`, `*.tsbuildinfo`  |
| Logs          | `*.log`                                  |
| Local secrets | `.env`, `.env.*`, but not `.env.example` |

```gitignore
node_modules/
dist/
coverage/
*.log

.env
.env.*
!.env.example
```

Put files that your own computer or editor creates, such as `.DS_Store`, in your personal ignore file, `~/.config/git/ignore`. Git reads it in every repository.

### Bad way

- Ignoring lockfiles such as `pnpm-lock.yaml`. Then everyone installs different versions.
- Committing `.env` "just for now". The secrets stay in the history even after you delete the file.

## Write patterns that work

### Correct way

| Pattern       | What it ignores                                    |
| ------------- | -------------------------------------------------- |
| `*.log`       | Every file that ends in `.log`, in any folder      |
| `/build`      | `build` at the root only, not `src/build`          |
| `dist/`       | Directories named `dist`, not files                |
| `dist/*`      | The contents of `dist`, so you can keep some files |
| `!dist/keep/` | Brings back `dist/keep/`, after `dist/*`           |

### Bad way

```gitignore
dist/
!dist/keep/
```

Git does not look inside an ignored directory, so `dist/keep/` stays ignored. Write `dist/*` instead of `dist/`.

---

## Examples

Find out why a file is ignored, or not:

```bash
git check-ignore -v dist/app.js
```

```text
.gitignore:2:dist/	dist/app.js
```

The output shows the file, line, and pattern that matched. A pattern that starts with `!` means that the file is not ignored.

---

## Verification

```bash
git ls-files --cached --ignored --exclude-standard
```

The command prints nothing. Otherwise, it lists files that are in Git although a rule ignores them.

## Troubleshooting

| Problem                                 | Solution                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------ |
| An ignored file still shows as modified | It was committed before the rule. Run `git rm --cached <file>`, then commit.               |
| A file disappeared after a pull         | Someone ran `git rm --cached` on it. Recreate it locally, for example from `.env.example`. |
| A secret was committed                  | Rotate the secret. Removing the file does not remove it from the history.                  |
| A `!` rule does not bring a file back   | Its parent directory is ignored. Ignore the contents with `dir/*` instead of `dir/`.       |

## Related

- [Git attributes](./writing-gitattributes.md): Store every text file with the same line endings, whatever system people use.
- [Git commits](./committing-changes.md): Make commits that hold one logical change and are easy to review and revert.
