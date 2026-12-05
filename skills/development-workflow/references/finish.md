# Finish the Plan

Read this when every issue of the plan is closed.

1. When every issue of the plan is closed, run all the checks of the project.
2. Wait for the checks on GitHub. Mark the pull request as ready only when they pass, then watch again, because marking it ready can start more checks, such as an AI review:

   ```bash
   gh pr checks --watch
   gh pr ready
   gh pr checks --watch
   ```

3. Tell the user that the pull request is ready. **Never merge it**: a person squash-merges it.
4. Only now plan the next request.
5. After the merge, update `main` and delete the local branch:

   ```bash
   git switch main && git pull
   git branch -D <branch>
   ```
