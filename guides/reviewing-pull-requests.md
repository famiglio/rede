---
id: reviewing-pull-requests
description: 'Open small pull requests, and review them with clear, labeled comments.'
labels: [workflow, github]
---

# Pull requests and reviews

> Open small pull requests, and review them with clear, labeled comments.

---

## Purpose

Small pull requests get better reviews. Labeled comments show the author what must change before the merge.

## Prerequisites

- Your changes are on a branch created from an up-to-date `main`, as in the [development workflow](./planning-work-in-issues.md).
- The project's checks pass.

## Dependencies

- Git 2.40 or later
- [GitHub CLI](https://cli.github.com/) 2.40 or later

---

## Open a pull request

### Correct way

- Keep it to one plan, with fewer than about 400 changed lines, not counting lock files and snapshots.
- Read your own diff first with `git diff origin/main...HEAD`.
- If you use [CodeRabbit](./reviewing-with-coderabbit.md), run `coderabbit review --base main --gate major`, and fix the serious findings.
- Explain why the change is needed. List the checks you ran, and the ones you did not.

### Bad way

- A pull request with a new feature, a refactor, and a formatting change.
- An empty description, or "tests pass" when you did not run them.

## Review a pull request

### Correct way

Look for wrong behavior, missed edge cases, security problems, and missing tests. Start each comment with a [label](https://conventionalcomments.org/):

| Label                        | Blocks the merge?   |
| ---------------------------- | ------------------- |
| `issue (blocking):`          | Yes                 |
| `question:`                  | Until it's answered |
| `suggestion (non-blocking):` | No                  |
| `nitpick (non-blocking):`    | No                  |
| `praise:`                    | No                  |

### Bad way

- "This is wrong", with no reason and no label.
- Comments about spaces and quotes, which the formatter handles.

---

## Examples

```text
issue (blocking): An empty list reaches `parse()` here, and it throws.
question: What should callers get for an empty response?
praise: This test reproduces the bug clearly.
```

---

## Verification

```bash
gh pr checks
```

The required checks pass, and no blocking comment is open.

## Troubleshooting

| Problem                              | Solution                                                              |
| ------------------------------------ | --------------------------------------------------------------------- |
| The pull request is too big          | Split the request into several plans, each with its own pull request. |
| The author and the reviewer disagree | Ask a `question:`, and let the author answer before you block.        |

## Related

- [CodeRabbit](./reviewing-with-coderabbit.md): Get an AI review of your branch before a person reviews it.
- [Development workflow](./planning-work-in-issues.md): Plan work as GitHub issues and pull requests, so anyone can resume it.
- [Git commits](./committing-changes.md): Make commits that hold one logical change and are easy to review and revert.
