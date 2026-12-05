# Resume a Plan

Read this when open issues exist at the start of a session: a plan is in progress.

Finish it before anything else, even if the user asks for something new. Tell the user that the new request waits until the open issues are closed. Only the user can drop an issue, by closing it or labeling it `blocked`.

```bash
gh issue view N --comments
git switch <branch> && git pull
git log --oneline origin/main..HEAD
```

Find the branch in the draft pull request that lists the issue. Continue with the lowest-numbered open issue, with [work](work.md). Uncommitted changes come from an interrupted session: keep them if they belong to that issue, and ask the user otherwise.
