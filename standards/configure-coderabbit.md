---
id: configure-coderabbit
description: 'Let CodeRabbit review ready pull requests against the rules of your project.'
labels: [tooling, github, quality]
---

# CodeRabbit configuration

> Let CodeRabbit review ready pull requests against the rules of your project.

---

## Purpose

Without a configuration, the [CodeRabbit app](https://docs.coderabbit.ai/) reviews every draft and does not know the conventions of the project.

## Prerequisites

- The CodeRabbit app can access the repository.

## Dependencies

- Optional: the CodeRabbit CLI 0.9.1 or later, which validates the file

---

## Set up the reviews

### Correct way

Commit `.coderabbit.yaml` with the organization settings inherited, no reviews of drafts, and the files with your rules as review guidelines.

### Bad way

Changing the settings only in the CodeRabbit web app. Nobody can review the change, and other repositories cannot copy it.

## Change a setting

### Correct way

Change only what you need, and validate the file before you commit it.

### Bad way

Copying settings from another project without reading them. Every pull request gets different reviews.

---

## Examples

```yaml
version: 3
inheritance: true
reviews:
  auto_review:
    drafts: false
  behavior:
    code_guidelines:
      filePatterns:
        - rules/*.md
```

---

## Verification

```bash
coderabbit config validate .coderabbit.yaml --agent
```

The output holds `"ok": true`.

## Troubleshooting

| Problem                               | Solution                                                        |
| ------------------------------------- | --------------------------------------------------------------- |
| CodeRabbit reviews drafts             | Set `reviews.auto_review.drafts` to `false`.                    |
| The reviews ignore your rules         | Add the files with the rules to `code_guidelines.filePatterns`. |
| A setting of the organization is gone | Set `inheritance` to `true`.                                    |

## Related

- [CodeRabbit](./review-with-coderabbit.md): Get an AI review of your branch before a person reviews it.
