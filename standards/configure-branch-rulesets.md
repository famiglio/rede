---
id: configure-branch-rulesets
description: 'Protect the main branch, so every change reaches it through a reviewed pull request.'
labels: [github, git, workflow, security]
---

# Branch rulesets

> Protect the main branch, so every change reaches it through a reviewed pull request.

---

## Purpose

Without protection, anyone with write access can push to the main branch, delete it, or rewrite its history, and skip every check.

## Prerequisites

- You administer the GitHub repository.
- CI checks every pull request.

## Dependencies

- The [GitHub CLI](https://cli.github.com/)

---

## Protect the default branch

### Correct way

One ruleset that targets the default branch: no deletion, no force push, changes only through pull requests with squash merges, and the checks that run on every pull request.

### Bad way

A branch without rules. One mistaken push or `git push --force` changes the history of everyone.

## Choose the required checks

### Correct way

Require the checks that every pull request runs, by job name, from GitHub Actions.

### Bad way

Requiring a check that runs only when some files change. The other pull requests wait for it forever.

---

## Examples

```bash
gh api --method POST repos/{owner}/{repo}/rulesets --input ruleset.json
```

---

## Verification

```bash
gh api repos/{owner}/{repo}/rules/branches/main --jq '.[].type'
```

The output lists `deletion`, `non_fast_forward`, `pull_request`, and `required_status_checks`.

## Troubleshooting

| Problem                                  | Solution                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| A required check waits forever           | Its job was renamed or does not run on every pull request. Update the ruleset. |
| The API answers 403 and names an upgrade | The plan does not support rulesets on private repositories.                    |
| Two sets of rules apply                  | Move the classic branch protection into the ruleset, then remove it.           |

## Related

- [GitHub Actions](./write-github-workflows.md): Check every pull request automatically.
- [Pull requests and reviews](./review-pull-requests.md): Open small pull requests, and review them with clear, labeled comments.
