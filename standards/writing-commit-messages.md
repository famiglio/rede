---
id: writing-commit-messages
description: 'Write commit messages in one format that people and tools can read.'
labels: [workflow, git]
---

# Conventional commits

> Write commit messages in one format that people and tools can read.

---

## Purpose

When every message has the same shape, people can scan the history, and tools can build changelogs and choose version numbers from it.

## Prerequisites

- You have read `commitlint.config.*` and `cz.config.*`, if they exist. Projects can allow different types, scopes, or emoji.

## Dependencies

These packages, installed as development dependencies and configured in the project:

- `@commitlint/cli` and `@commitlint/config-conventional`, configured in `commitlint.config.*`. Commitlint checks the format of each message.
- `czg`, configured in `cz.config.*`. It asks a few questions and writes the message for you, with `pnpm exec czg`.

---

## Choose the type

### Correct way

| Type       | Emoji | Use it for                                      |
| ---------- | ----- | ----------------------------------------------- |
| `feat`     | ✨    | A new feature                                   |
| `fix`      | 🐛    | A bug fix                                       |
| `docs`     | 📖    | Documentation only                              |
| `style`    | 🎨    | Formatting, with no change in meaning           |
| `refactor` | 🧹    | A code change that is not a feature or a fix    |
| `perf`     | 🚀    | A performance improvement                       |
| `test`     | 🧪    | Tests                                           |
| `build`    | 📦    | The build system or dependencies                |
| `ci`       | 🤖    | CI configuration and scripts                    |
| `chore`    | ♻️    | Other changes that do not touch source or tests |
| `revert`   | 🔙    | Undoing an earlier commit                       |

Add the emoji only when the project's czg configuration sets `useEmoji: true`.

### Bad way

Calling a new feature `chore`, which hides it from the changelog.

## Choose the scope

### Correct way

Use a scope only when the project allows it. With `@famiglio/commitlint-config`, the scopes are `release` and the names of the workspace packages. In a project with one package, leave the scope out.

### Bad way

```text
feat(skills): add a skill
```

Commitlint rejects it when `skills` is not an allowed scope.

## Write the summary

### Correct way

Use the imperative, start with a lowercase letter, and leave out the final period. Keep the header within 72 characters. Add `!` before the colon for a breaking change, and put the reason in the body when the change does not explain itself.

```text
feat: add a dry-run flag
```

### Bad way

```text
Added some stuff.
```

---

## Examples

```text
feat!: ✨ remove the v1 manifest

Clients must read the v2 manifest, which holds the same fields.

BREAKING CHANGE: the v1 manifest is no longer generated.
Closes #42
```

---

## Verification

Check a message before you commit:

```bash
printf '%s\n' "feat: add a dry-run flag" | pnpm exec commitlint
```

Check your last commit:

```bash
pnpm exec commitlint --last --verbose
```

## Troubleshooting

| Problem                      | Solution                                                    |
| ---------------------------- | ----------------------------------------------------------- |
| `scope must be one of`       | Leave the scope out, or use one that the error lists.       |
| `subject may not end with .` | Remove the final period.                                    |
| `header must not be longer`  | Move the details to the body.                               |
| The emoji does not match     | Take it from the table, or from the project's czg settings. |

## Related

- [Commitlint](./configuring-commitlint.md): Reject commit messages that do not follow the project's format.
- [Git commits](./committing-changes.md): Make commits that hold one logical change and are easy to review and revert.
