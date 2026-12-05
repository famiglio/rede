---
id: configuring-git
description: 'Set up Git once on each computer, so it works the same way everywhere.'
labels: [tooling, git]
---

# Git settings

> Set up Git once on each computer, so it works the same way everywhere.

---

## Purpose

A few settings give your commits the right author and prevent problems with line endings and unnecessary merge commits.

## Prerequisites

- Git is installed.

## Dependencies

- Git 2.40 or later

---

## Set your identity

### Correct way

Set the name and email that appear in your commits:

```bash
git config --global user.name "Ada Lovelace"
git config --global user.email "ada@example.com"
```

To keep your email private on GitHub, use the `noreply` address from your GitHub email settings.

### Bad way

Committing without an identity. Git then guesses one from your computer, and the commits do not appear in your GitHub profile.

## Set the defaults

### Correct way

| Setting              | Value   | What it does                                     |
| -------------------- | ------- | ------------------------------------------------ |
| `init.defaultBranch` | `main`  | Names the first branch `main`                    |
| `pull.rebase`        | `true`  | Puts your commits on top when you pull           |
| `fetch.prune`        | `true`  | Forgets branches that were deleted on the server |
| `core.autocrlf`      | `input` | Saves files with Unix line endings               |

### Bad way

- Relying on each person's settings for line endings. Add a [`.gitattributes`](./writing-gitattributes.md) file to the repository too.
- Changing `core.ignorecase`. Git sets it for your file system, and a wrong value can create duplicate files. To change only the capital letters of a file name, use `git mv`.

---

## Examples

```bash
git config --global init.defaultBranch main
git config --global pull.rebase true
git config --global fetch.prune true
git config --global core.autocrlf input
```

---

## Verification

```bash
git config --show-scope --get-regexp '^(user\.(name|email)|init\.defaultbranch|pull\.rebase|fetch\.prune|core\.autocrlf)$'
```

Each setting appears with the `global` scope and the value in the tables.

## Troubleshooting

| Problem                                    | Solution                                                                            |
| ------------------------------------------ | ----------------------------------------------------------------------------------- |
| Every line of a file shows as changed      | The line endings differ. Add a [`.gitattributes`](./writing-gitattributes.md) file. |
| A pull stops because of local changes      | Commit them, or run `git stash` first.                                              |
| Commits show the wrong author              | Check `user.name` and `user.email`, also with the `local` scope.                    |
| A file renamed with new capitals is missed | Rename it with `git mv`, for example `git mv readme.md README.md`                   |

## Related

- [Git commits](./committing-changes.md): Make commits that hold one logical change and are easy to review and revert.
- [Git attributes](./writing-gitattributes.md): Store every text file with the same line endings, whatever system people use.
