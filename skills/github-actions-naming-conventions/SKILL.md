---
name: github-actions-naming-conventions
description: Name GitHub Actions workflow files after what they do - kebab-case, starting with a verb, .yml - and rename them safely. Use when creating or renaming a file in .github/workflows/.
license: MIT
metadata:
  author: famiglio
  category: naming
---

# GitHub Actions Workflow Names

People find the right workflow from its file name, without opening each file.

## Procedure

1. **Name the file after what the workflow does,** starting with a verb, in lowercase kebab-case, with `.yml`:

   | Workflow                          | File                     |
   | --------------------------------- | ------------------------ |
   | Lint, format, and spelling checks | `check-code-quality.yml` |
   | Pull request title check          | `check-pr-title.yml`     |
   | Publishing to npm                 | `publish-npm.yml`        |
   | Deploying to production           | `deploy-production.yml`  |

   Never use `ci.yml`, `main.yml`, `workflow.yml`, `pipeline.yml`, or `actions.yml`.

2. **Write the `name:` for people,** in title case, such as `name: Check Code Quality`.

3. **Rename safely:**
   - Use `git mv`, in a commit that changes nothing else.
   - Keep the job names. The branch ruleset requires checks by job name, not by file name.
   - Update the status badges and scripts that use the old file name.

## Verification

```bash
ls .github/workflows | grep -E '[A-Z_ ]|\.yaml$|^(ci|main|workflow|pipeline|actions)\.yml$' || echo "Workflow names are fine."
```
