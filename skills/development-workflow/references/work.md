# Work Issue by Issue

Read this for each open issue of the plan, from the lowest number.

1. Make only the change of that issue.
2. Run the checks of the project, such as `pnpm lint:check`.
3. Commit with the `git-commit` and `conventional-commit` skills, and push right away:

   ```bash
   git push -u origin HEAD
   ```

4. After the first push, open a draft pull request for the whole plan. Its title becomes the commit message on `main`, so write it in the Conventional Commits format. List every issue of the plan:

   ```bash
   gh pr create --draft --title "feat: ✨ add a dark theme" --body-file pr.md
   ```

   ```markdown
   Closes #12
   Closes #13
   ```

5. Close the issue, with the commit that did it:

   ```bash
   gh issue close N --comment "Done in $(git rev-parse --short HEAD)."
   ```

If you find more work, create a new issue, and add `Closes #N` for it to the pull request.

Then check the plan again with `gh issue list --state open`. If an issue of the plan is still open, continue with the lowest-numbered one. If none is open, follow [finish](finish.md).
