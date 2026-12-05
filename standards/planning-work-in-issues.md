---
id: planning-work-in-issues
description: 'Plan work as GitHub issues and pull requests, so anyone can resume it.'
labels: [workflow, github]
---

# Development workflow

> Plan work as GitHub issues and pull requests, so anyone can resume it.

---

## Purpose

Work survives interruptions when the plan and the progress are on GitHub, instead of in one session's memory. If an agent runs out of credits, another agent, or you, can read the open issues and the branch and continue where it stopped. Agents that use Rede follow this workflow, so this standard also tells you what to expect from them.

## Prerequisites

- You can push to the repository.
- You are signed in to the GitHub CLI. Check with `gh auth status`.
- `main` accepts only pull requests, merged with squash.

## Dependencies

- Git 2.40 or later
- [GitHub CLI](https://cli.github.com/) 2.40 or later

---

## Plan the request

### Correct way

1. Check the open issues. If some are open, finish them first: a new request waits until the current plan is done.
2. Split the request into atomic changes, and create one issue for each. Group changes in one issue only when they cannot work apart.
3. Create one branch for the plan from `main`, such as `feat/dark-theme`.
4. Reuse the labels that exist. Add `blocked` to an issue that agents should leave alone.

| Where        | What it holds                                              |
| ------------ | ---------------------------------------------------------- |
| Issues       | The plan: one issue for each change, with its verification |
| Branch       | The commits, pushed after each issue                       |
| Pull request | The whole plan: `Closes #N` for each issue, and the checks |

### Bad way

- Starting to edit before the plan is in issues.
- One issue called "Improve the app", which nobody else can pick up.
- Starting a new request while issues of the last one are still open.

## Deliver the plan

### Correct way

1. Work on one issue at a time. Commit, push, then close the issue with a comment that names the commit.
2. After the first push, open a draft pull request with `Closes #N` for each issue. Its title becomes the commit message on `main`, so write it in the [Conventional Commits](./writing-commit-messages.md) format.
3. When every issue is closed, mark the pull request as ready and wait for the checks.
4. Review it, and merge it with squash.

Agents push and close issues without asking, but they never merge: you do. An issue is closed when its change is pushed, even if the pull request is not merged yet.

### Bad way

- Commits that stay on one computer: they are lost if the session stops.
- Closing every issue at the end: the next session cannot tell what is done.

---

## Examples

```bash
gh issue create --title "Add the theme colors" --label enhancement --body-file colors.md
gh issue create --title "Add the theme switch to the settings" --label enhancement --body-file switch.md
git switch -c feat/dark-theme

git commit -m "feat: add the theme colors"
git push -u origin HEAD
gh pr create --draft --title "feat: add a dark theme" --body $'Closes #12\nCloses #13'
gh issue close 12 --comment "Done in $(git rev-parse --short HEAD)."
```

---

## Verification

```bash
git status --short
gh issue list --state open
gh pr list --state open
```

During the work, the open issues are the work left. At the end, no issue of the plan is open, the pull request is ready, its checks pass, and nothing is left uncommitted.

## Troubleshooting

| Problem                                  | Solution                                                                      |
| ---------------------------------------- | ----------------------------------------------------------------------------- |
| An agent will not start your new request | Issues of the last plan are open. Let it finish, or close or block them.      |
| An agent works on the wrong issue        | Add the `blocked` label to that issue.                                        |
| An agent cannot create issues            | Sign in with `gh auth login`, and check that you can write to the repository. |

## Related

- [Git commits](./committing-changes.md): Make commits that hold one logical change and are easy to review and revert.
- [Conventional commits](./writing-commit-messages.md): Write commit messages in one format that people and tools can read.
