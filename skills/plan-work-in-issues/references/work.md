# Deliver an Issue

Read this for each issue of the plan, in the order of the task list (IW-7).

1. **Make only the change of that issue.**
2. **Run the checks** that its **Verify:** line names, and the checks of the project, such as `pnpm lint+fmt:check` and `pnpm test`.
3. **Commit** with the `commit-change` skill. The pull request closes the issue, not the commit: the squash merge replaces the commit messages.
4. **Push** right away:

   ```sh
   git push -u origin HEAD
   ```

5. **Tick the issue** in the plan issue:

   ```sh
   plan=<plan-number>
   issue=<issue-number>
   gh issue view "$plan" --json body --jq .body > plan.md &&
     test -s plan.md &&
     sed -E "s/^- \[ \] #${issue}([[:space:]]|$)/- [x] #${issue}\1/" plan.md > plan.updated.md &&
     grep -Eq "^- \[x\] #${issue}([[:space:]]|$)" plan.updated.md &&
     gh issue edit "$plan" --body-file plan.updated.md &&
     rm -f plan.md plan.updated.md
   ```

   Never close the issue by hand: it closes when its pull request is merged (IW-10).

6. **After the first push**, open a draft pull request (IW-8). Its title becomes the commit on `main`, so it follows Conventional Commits. Fill in the pull request template:

   ```sh
   gh pr create --draft --base main --title "feat: ✨ add a dark theme" --body-file pr.md
   ```

   ```markdown
   Plan: #43

   Closes #41
   Closes #42
   ```

   When the branch delivers the last issues of the plan, add `Closes #<plan>` too.

Work found along the way becomes a new issue, linked from the plan (IW-9). Then continue with the next unticked issue, or follow [finish.md](finish.md).
