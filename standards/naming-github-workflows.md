---
id: naming-github-workflows
description: 'Name a GitHub Actions workflow after what it does.'
labels: [ci, github, naming]
---

# Workflow names

> Name a GitHub Actions workflow after what it does.

---

## Purpose

People can find the right workflow without opening each file.

## Prerequisites

- The repository has workflows in `.github/workflows/`.

## Dependencies

- None

---

## Name the file

### Correct way

Start with a verb, and use lowercase words with hyphens:

- `check-code-quality.yml`
- `check-pr-title.yml`
- `publish-npm.yml`
- `deploy-production.yml`

### Bad way

- `ci.yml`
- `main.yml`
- `Deploy_Production.yaml`

## Rename a workflow

### Correct way

Use `git mv`, keep the job names, and update the status badges that use the old file name.

### Bad way

- Changing what the workflow does in the same commit, which makes the rename hard to review.
- Renaming a job that the branch ruleset requires. Pull requests then wait for a check that never comes.

---

## Examples

`.github/workflows/check-code-quality.yml`:

```yaml
name: Check Code Quality
```

---

## Verification

```bash
ls .github/workflows
```

You can tell what each workflow does from its name.

## Troubleshooting

| Problem                                          | Solution                                                |
| ------------------------------------------------ | ------------------------------------------------------- |
| A status badge is broken after you rename a file | Update the file name in the badge's address.            |
| The old workflow still appears on GitHub         | Its earlier runs keep it in the list. Disable it there. |

## Related

- [GitHub Actions](./writing-github-workflows.md): Check every pull request automatically.
