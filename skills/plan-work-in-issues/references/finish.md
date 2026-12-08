# Finish the Branch

Read this when every issue of the branch is ticked.

1. **Run every check** of the project, and wait for the checks on GitHub:

   ```sh
   gh pr checks --watch
   ```

2. **Mark the pull request ready** only when they pass (IW-11):

   ```sh
   gh pr ready
   ```

3. **Tell the user** that it is ready. Never merge it: a person squash-merges it (IW-12).
4. **After the merge**, update `main` and delete the branch:

   ```sh
   git switch main && git pull --ff-only
   git branch -D <branch>
   ```

   The merge closes the issues of the branch. If the plan has unticked issues left, start the next branch from the new `main`. Otherwise the plan is closed, and the next request can be planned.
