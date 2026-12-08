# Plan a Request

Read this when a new request arrives and no plan is open. Plan the whole request before you edit any file (IW-3).

1. **Split the request** into steps that can be reviewed and verified on their own. Group changes only when they cannot work apart. Ask the user first when a requirement is unclear.
2. **Create one issue for each step**, in the order you will do them (IW-4):
   - Title: an imperative summary, such as `Add the theme colors`.
   - Body: what to change, why, and a **Verify:** line with the command that proves it.
   - Labels: reuse the existing ones, from `gh label list` (IW-9).

   ```sh
   gh issue create --title "Add the theme colors" --label enhancement --body-file step.md
   ```

3. **Create the plan issue**, with a task list that links every step:

   ```markdown
   Part of #23.

   - [ ] #41 add the theme colors
   - [ ] #42 switch the theme from the settings
   ```

   Then add `Part of #<plan>.` to the body of each step issue.

4. **Create the branch** from an up-to-date `main`, named after the plan issue (IW-5):

   ```sh
   git switch main && git pull --ff-only
   git switch -c feat/43-dark-theme
   ```

   Use a Conventional Commits type. A large plan may use a few branches, one pull request each, when their steps can be reviewed apart (IW-6).

Then follow [work.md](work.md).
