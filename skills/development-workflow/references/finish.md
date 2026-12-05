# Finish the Plan

Read this when every issue of the plan is closed.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:e4e2b7d32eced1cbbdfe35da636d984b2c8e5945a3e0d22c7cc10c5e97431cf3 -->

1. When every issue of the plan is closed, run all the checks of the project.

2. Wait for the GitHub checks to pass before marking the pull request as ready:

   ```bash
   gh pr checks --watch && gh pr ready
   ```

   If marking it ready starts additional checks, run `gh pr checks --watch` again and wait for them to pass.

3. Tell the user that the pull request is ready. **Never merge it**: a person squash-merges it.
4. Only now plan the next request.
5. After the merge, update `main` and delete the local branch:

   ```bash
   git switch main && git pull
   git branch -D <branch>
   ```

<!-- /coderabbit-ai-generated:v1 -->
