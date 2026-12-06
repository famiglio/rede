---
description: Review a pull request with Conventional Comments that say what blocks the merge, without changing its code.
argument-hint: '<number or link>'
skills:
  - review-pull-request
---

# Review an open pull request

Review pull request `<number or link>`.

With the `review-pull-request` skill:

1. Read the description, the linked issues, and the whole diff. Check out the branch and run the checks if the diff changes behavior.
2. Write each comment as a Conventional Comment, and mark what blocks the merge.
3. Show me the comments before you post them.

Do not push to the branch, approve, or merge. When you finish, give me a summary: approve, comment, or request changes, and why.
