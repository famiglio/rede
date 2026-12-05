---
description: Name each GitHub Actions workflow file after what it does, in kebab-case, starting with a verb.
trigger: glob
globs: '.github/workflows/*.yml, .github/workflows/*.yaml'
---

# GitHub Actions Workflow Names

## Rules

1. Name the file after what the workflow does, starting with a verb, in lowercase kebab-case: `check-code-quality.yml`, `check-pr-title.yml`, `publish-npm.yml`, `deploy-production.yml`.
2. Never use a generic name such as `ci.yml`, `main.yml`, `workflow.yml`, `pipeline.yml`, or `actions.yml`.
3. Use the `.yml` extension.
4. Write the `name:` inside the file for people, in title case: `Check Code Quality`.
5. Rename with `git mv`, in a commit that changes nothing else. Keep the job names: the branch ruleset requires checks by job name.

Use `skills/github-actions-naming-conventions/SKILL.md` for the checks.
