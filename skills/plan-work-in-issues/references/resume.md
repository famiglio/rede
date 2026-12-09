# Resume a Plan

Read this when an open plan exists at the start of a session. Continue it before anything else, even when the user asks for something new, and tell the user that the new request waits (IW-2). Only a person drops an issue, by closing it or labeling it `blocked`.

1. **Read the plan** and its next unticked issue after setting `plan` and `issue` from the open issues list:

   ```sh
   plan=<plan-number>
   issue=<next-issue-number>
   gh issue view "$plan" --json body
   gh issue view "$issue" --json body,comments
   ```

2. **Find the branch** in the open pull request that links the plan, or by the plan number in its name, then set `branch` before switching:

   ```sh
   gh pr list --state open --limit 1000 --json number,headRefName,body
   branch=<branch-name>
   git switch "$branch" && git pull --ff-only
   git log --oneline origin/main..HEAD
   ```

3. **Check the uncommitted changes.** Reconcile the branch, pushed commit, plan issue and draft PR before choosing the next issue. Keep uncommitted changes only when they belong to the next issue, and ask the user otherwise.

Then follow [work.md](work.md) for the first unticked issue.
