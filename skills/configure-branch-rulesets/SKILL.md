---
name: configure-branch-rulesets
description: Create or update the branch rulesets of a GitHub repository with gh, above all the one that protects the default branch (main or master) - no deletion or force push, changes only through pull requests, squash merges, and required checks from GitHub Actions - after the user approves it. Use when creating or auditing a repository, when the default branch is unprotected or uses classic branch protection, or when a required check changes.
license: MIT
compatibility: Requires the GitHub CLI (gh), signed in as an administrator of the repository.
metadata:
  author: famiglio
  category: workflow
---

# Configure Branch Rulesets

Protect the default branch of a GitHub repository with a ruleset, so that every change reaches it through a pull request with passing checks.

## Prerequisites

- `gh auth status` succeeds, and the account administers the repository:

  ```bash
  gh repo view --json nameWithOwner,defaultBranchRef,viewerPermission
  ```

  `viewerPermission` is `ADMIN`. If not, give the user the ruleset to apply, and stop.

- CI runs on every pull request (see the `write-github-workflows` skill).

## Procedure

1. **Read what protects the branch now:**

   ```bash
   gh api repos/{owner}/{repo}/rulesets
   gh api repos/{owner}/{repo}/rules/branches/<default-branch>
   gh api repos/{owner}/{repo}/branches/<default-branch>/protection
   ```

   The last command returns 404 when there is no classic branch protection. Update a ruleset that already targets the default branch instead of adding a second one.

2. **Find the required checks.** List the check runs of a recent pull request:

   ```bash
   gh pr checks <number>
   ```

   Require only the checks that run on every pull request. A check limited by `paths`, or one that only some pull requests start, blocks the others forever.

3. **Write the ruleset** from [the template](assets/ruleset.json), in a temporary file:
   - `~DEFAULT_BRANCH` targets `main` or `master`, whatever the repository uses.
   - `deletion` and `non_fast_forward` forbid deleting the branch and force pushes.
   - `pull_request` allows only squash merges. Raise `required_approving_review_count` when the team has more than one person.
   - `required_status_checks` lists the checks of step 2 by job name. `integration_id` 15368 is GitHub Actions: no other app can report them.
   - `bypass_actors` lets repository administrators (`actor_id` 5) bypass the rules. Remove it to protect the branch from everyone.

4. **Show the ruleset to the user, and wait for approval.** It changes how everyone works on the repository.

5. **Apply it:**

   ```bash
   gh api --method POST repos/{owner}/{repo}/rulesets --input ruleset.json
   gh api --method PUT repos/{owner}/{repo}/rulesets/ ruleset.json < id > --input
   ```

   Use `POST` for a new ruleset, and `PUT` with the ID of step 1 to update one. A 403 that names an upgrade means that the plan does not support rulesets on private repositories: tell the user.

6. **Remove classic branch protection only after the user agrees,** when the ruleset replaces it:

   ```bash
   gh api --method DELETE repos/{owner}/{repo}/branches/ < default-branch > /protection
   ```

## Verification

```bash
gh api repos/{owner}/{repo}/rules/branches/ '.[].type' < default-branch > --jq
```

It lists `deletion`, `non_fast_forward`, `pull_request`, and `required_status_checks`, and the next pull request shows the required checks.
