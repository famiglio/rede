# Plan a Request

Read this when a new request arrives and no issue is open.

Plan the whole request before you edit any file.

1. **Split the request into atomic changes.** Each one can be reviewed and verified on its own. Group changes only when they cannot work apart. Ask the user first if a requirement is unclear.
2. **Create one issue for each change**, in the order you will do them:
   - Title: an imperative summary, such as `Add the theme colors`.
   - Body: what to change, why, and how to verify it.
   - Labels: reuse the existing ones (`gh label list`). Never create, edit, or close milestones.
3. **Create a branch from an up-to-date `main`**, named `<type>/<slug>`, such as `feat/dark-theme`. Use a Conventional Commits type. If the request depends on a pull request that is not merged yet, ask the user before you start.

Then follow [work](work.md).
