---
description: Split a request into atomic GitHub issues on one branch and one draft pull request, before any file changes.
argument-hint: '<the request>'
skills:
  - plan-work-in-issues
---

# Plan a request

Plan this request, and do not edit files yet:

`<the request>`

With the `plan-work-in-issues` skill:

1. Read the state: open issues, open pull requests, the branch, and uncommitted changes. If issues of an earlier plan are open, stop and tell me.
2. Split the request into atomic changes, one GitHub issue for each, in the order to deliver them.
3. Show me the issues before you create them.

After I approve, create the issues and a branch from an up-to-date `main`, then deliver them one by one.
