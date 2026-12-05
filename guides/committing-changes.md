---
id: committing-changes
description: 'Make commits that hold one logical change and are easy to review and revert.'
labels: [workflow, git]
---

# Git commits

> Make commits that hold one logical change and are easy to review and revert.

---

## Purpose

When a commit contains one change, you can understand it quickly and undo it without losing anything else.

## Prerequisites

- Your changes are in a Git repository.
- You know the project's [message format](./writing-commit-messages.md).

## Dependencies

- Git 2.40 or later

---

## Stage and commit

### Correct way

1. Read what changed with `git status --short` and `git diff`.
2. Stage only the files for this change. Use `git add -p` when one file contains two changes.
3. Read the staged changes with `git diff --cached`.
4. Commit, and let the hooks run.

### Bad way

```bash
git add .
git commit --no-verify -m "various fixes"
```

This can commit secrets and build output, skips the checks, and mixes unrelated changes.

## Protect shared history

### Correct way

Fix a mistake on `main` with a new commit, or with `git revert`.

### Bad way

Amending or force-pushing commits that others may already have.

---

## Examples

```bash
git add src/empty-state.ts tests/empty-state.test.ts
git diff --cached
git commit -m "fix: correct the empty state"
git log -1 --stat
```

---

## Verification

```bash
git log -1 --stat
git status --short
```

The commit lists only the files for this change.

## Troubleshooting

| Problem                                     | Solution                                                   |
| ------------------------------------------- | ---------------------------------------------------------- |
| You committed too much, and have not pushed | Run `git reset --soft HEAD~1`, then stage the right files. |
| A hook stops the commit                     | Read its message, fix the problem, and commit again.       |

## Related

- [Conventional commits](./writing-commit-messages.md): Write commit messages in one format that people and tools can read.
- [Skill](../skills/committing-changes/SKILL.md): The steps that agents follow.
- [Rule](../rules/committing-changes.md): The policy that agents follow.
- [Development workflow](./planning-work-in-issues.md): Plan work as GitHub issues and pull requests, so anyone can resume it.
