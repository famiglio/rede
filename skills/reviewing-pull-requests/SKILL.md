---
name: reviewing-pull-requests
description: Prepare a focused pull request - self-review the diff, write a truthful description - and review pull requests with Conventional Comments that mark what blocks the merge. Use when opening or marking a pull request ready, writing its description, or reviewing someone's pull request.
license: MIT
compatibility: Requires git >= 2.40 and an authenticated GitHub CLI (gh) >= 2.40.
metadata:
  author: famiglio
  category: workflow
---

# Pull Requests and Reviews

Small pull requests get better reviews, and labeled comments show the author what must change before the merge. Open and update pull requests with the `planning-work-in-issues` skill: one draft pull request for each plan, squash-merged by a person.

## Choose the task

- **Your own pull request, before it is ready:** follow [prepare](references/prepare.md).
- **Someone else's pull request, or an agent's:** follow [review](references/review.md).

## Verification

```bash
git diff --stat origin/main...HEAD
gh pr checks
```

Only the files of the plan changed, the required checks pass, and no `issue (blocking):` thread is open.
