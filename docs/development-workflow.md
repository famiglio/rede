---
id: development-workflow
description: 'Plan work as GitHub issues and pull requests, so anyone can resume it.'
labels: [workflow, github]
---

# Development workflow

> Plan work as GitHub issues and pull requests, so anyone can resume it.

---

## Purpose

Work survives interruptions when the plan and the progress are on GitHub, instead of in one session's memory. If an agent runs out of credits, another agent, or you, can read the issue and the branch and continue where it stopped. Agents that use Rede follow this workflow, so this guide also tells you what to expect from them.

## Prerequisites

- You can push to the repository.
- You are signed in to the GitHub CLI. Check with `gh auth status`.
- `main` accepts only pull requests, merged with squash.

## Dependencies

- Git 2.40 or later
- [GitHub CLI](https://cli.github.com/) 2.40 or later

---

## Plan the work

### Correct way

1. Check the open issues and pull requests, and continue any work in progress.
2. Create one issue for each change that can be merged on its own. Write the goal, the steps as a checklist, and how to verify the result.
3. Create a branch from `main`, such as `feat/dark-theme`.
4. Reuse the labels that exist. Add `blocked` to an issue that agents should leave alone.

| Where        | What it holds                                        |
| ------------ | ---------------------------------------------------- |
| Issue        | The goal, the steps as a checklist, and verification |
| Branch       | The commits, pushed after each step                  |
| Pull request | The checks, and the link that closes the issue       |

### Bad way

- Starting to edit before the work is in an issue.
- One issue called "Improve the app", which nobody else can pick up.

## Deliver the work

### Correct way

1. After each step, commit, push, and check the step in the issue.
2. After the first push, open a draft pull request with `Closes #N` in its description. Its title becomes the commit message on `main`, so write it in the [Conventional Commits](./conventional-commit.md) format.
3. When every step is checked, mark the pull request as ready and wait for the checks.
4. Review it, and merge it with squash. The issue closes by itself.

Agents push without asking, but they never merge: you do.

### Bad way

- Commits that stay on one computer: they are lost if the session stops.
- Waiting until the end to update the issue: the next session cannot tell what is done.

---

## Examples

```bash
gh issue create --title "Add a dark theme" --label enhancement --body-file issue.md
git switch -c feat/dark-theme
git commit -m "feat: add the theme colors"
git push -u origin HEAD
gh pr create --draft --title "feat: add a dark theme" --body "Closes #12"
```

`issue.md`:

```markdown
## Goal

Let people switch to a dark theme.

## Steps

- [x] Add the theme colors
- [ ] Add the switch to the settings page

## Verification

- `pnpm test` passes.
```

---

## Verification

```bash
git status --short
gh pr list --state open
gh issue list --state open
```

During the work, the issue shows the next unchecked step. At the end, the pull request is ready, its checks pass, and nothing is left uncommitted.

## Troubleshooting

| Problem                             | Solution                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| An agent works on the wrong issue   | Add the `blocked` label to that issue.                                         |
| An agent cannot create issues       | Sign in with `gh auth login`, and check that you can write to the repository.  |
| A new session starts the work again | Check that the issue has the steps as a checklist, with the done ones checked. |

## Related

- [Git commits](./git-commit.md): Make commits that hold one logical change and are easy to review and revert.
- [Conventional commits](./conventional-commit.md): Write commit messages in one format that people and tools can read.
