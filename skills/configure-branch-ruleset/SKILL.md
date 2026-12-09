---
name: configure-branch-ruleset
description: Protect the default branch with one GitHub ruleset kept in .github/rulesets/protect-default-branch.json - no deletion or force push, squash-merged pull requests only, and the CI checks that run on every pull request - and let an administrator apply it, with the merge options and labels, after a dry run. Use when the user asks to protect main, set up branch protection or a ruleset, require checks, when a pull request waits for a check that never runs, or when a required CI job is renamed or removed.
license: MIT
compatibility: Requires Node.js 24.2 or later, Git, and the GitHub CLI (gh). Applying the settings needs admin access to the repository.
metadata:
  author: famiglio
  standard: branch-protection
---

# Configure Branch Ruleset

Keep the protection of the default branch in a file that can be reviewed, and apply it with a script that shows it first, as the branch-protection standard says. An agent writes the file and runs the dry run; a person applies it (AG-10).

<!-- famiglio:requirements:start branch-protection -->
<!-- Copied from the branch-protection standard by `pnpm sync:skills`. Do not edit. -->

- **BP-1** (must) Protect the default branch with one ruleset that targets it.
- **BP-2** (must) Forbid deleting the default branch and force-pushing to it.
- **BP-3** (must) Accept changes only through pull requests, merged with squash.
- **BP-4** (must) Require the CI checks that run on every pull request, by job name, reported by GitHub Actions.
- **BP-5** (must not) Require a check that runs only on some pull requests, such as a job limited by `paths`: the other pull requests wait for it forever.
- **BP-6** (should) Require an approving review when the team has more than one person.
- **BP-7** (must not) Keep classic branch protection next to the ruleset. Move its rules into the ruleset, then remove it.
- **BP-8** (must) Show a new or changed ruleset to the repository's administrators before it is applied.

<!-- famiglio:requirements:end -->

## Steps

1. **Read what protects the branch now:**

   ```sh
   gh api "repos/{owner}/{repo}/rulesets"
   gh api "repos/{owner}/{repo}/branches/$(gh repo view --json defaultBranchRef --jq .defaultBranchRef.name)/protection"
   ```

   The second command returns 404 when there is no classic branch protection. Keep one ruleset for the default branch (BP-1).

2. **Find the required checks:** the CI jobs that run on every pull request, by job name, with no `paths` filter and no `if` (BP-4, BP-5):

   ```sh
   gh pr checks <number>
   ```

3. **Write the ruleset** from [assets/protect-default-branch.json](assets/protect-default-branch.json) to `.github/rulesets/protect-default-branch.json`:
   - `deletion` and `non_fast_forward` forbid deleting the branch and force pushes (BP-2).
   - `pull_request` allows only squash merges (BP-3). Raise `required_approving_review_count` when the team has more than one person (BP-6).
   - `required_status_checks` lists the jobs of step 2. `integration_id` 15368 is GitHub Actions, so no other app can report them.
   - `bypass_actors` lets organization and repository administrators bypass the rules.

4. **Copy the script** [scripts/apply-repository-settings.ts](scripts/apply-repository-settings.ts) to `scripts/`. In a Node.js repository, add a script to `package.json` so that people run the same command:

   ```sh
   npm pkg set scripts.apply:repository-settings="node scripts/apply-repository-settings.ts"
   ```

   In a repository without `package.json`, run `node scripts/apply-repository-settings.ts [--dry-run]` directly (it uses only Node.js built-ins), or apply `.github/rulesets/protect-default-branch.json` directly with `gh api` when Node.js is not installed. The script also sets the merge options (squash only, the pull request title as the commit, delete the branch after the merge), the `dependencies` and `blocked` labels, and Dependabot alerts (DP-14). On a public repository it also turns on private vulnerability reporting (SECURITY.md), secret scanning with push protection (SC-11), and the CodeQL default setup (CI-15); a private repository needs GitHub Advanced Security for secret scanning and CodeQL (and skips private vulnerability reporting when not public), so the script skips them there.

5. **Commit the ruleset and the script** in a pull request, with the `commit-change` skill, so that the administrators review them (BP-8).
6. **Show the dry run** to the user:

   ```sh
   pnpm apply:repository-settings --dry-run
   ```

   In a repository without `package.json`, run `node scripts/apply-repository-settings.ts --dry-run`. A contributor without admin access can still print the preview; the script warns that a real run needs admin access.

7. **Ask an administrator to apply it** after the pull request is merged, from an up-to-date default branch:

   ```sh
   git switch "$(gh repo view --json defaultBranchRef --jq .defaultBranchRef.name)" && git pull --ff-only
   pnpm apply:repository-settings
   ```

   In a repository without `package.json`, run `node scripts/apply-repository-settings.ts` (or send `.github/rulesets/protect-default-branch.json` with `gh api`). The script stops when the checkout is not the default branch as it is on GitHub, so an old or unmerged ruleset is never applied. A 403 that names an upgrade means that the GitHub plan does not support rulesets on a private repository.

8. **Check the active ruleset and its parameters** before touching any existing protection:

   ```sh
   gh api "repos/{owner}/{repo}/rules/branches/$(gh repo view --json defaultBranchRef --jq .defaultBranchRef.name)"
   ```

   Confirm that the ruleset was not skipped, is active on the default branch, and includes `deletion` and `non_fast_forward` (BP-2), `pull_request` with `allowed_merge_methods: ["squash"]` and the expected `required_approving_review_count` (BP-3, BP-6), and `required_status_checks` with every required job context and `integration_id` 15368 (BP-4). If classic branch protection exists, verify that the active ruleset preserves every required check and approval rule from it.

9. **Remove classic branch protection** only after step 8 confirms equivalent active protection and the user agrees (BP-7). Keep classic branch protection if the ruleset was skipped or omits any required control:

   ```sh
   gh api --method DELETE "repos/{owner}/{repo}/branches/$(gh repo view --json defaultBranchRef --jq .defaultBranchRef.name)/protection"
   ```

   Then verify on the next pull request that GitHub reports the required checks.

## Remove or Rename a Required Job

1. **Remove the job from the ruleset first,** in its own pull request, and have it applied.
2. **Then change the workflow.** A pull request that deletes a required job waits for it forever.
