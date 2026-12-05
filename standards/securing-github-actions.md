---
id: securing-github-actions
description: 'Give workflows only the access they need.'
labels: [ci, github, security]
---

# GitHub Actions security

> Give workflows only the access they need.

---

## Purpose

A workflow can have access to your code and secrets, so a mistake in it can expose both.

## Prerequisites

- The repository has workflows in `.github/workflows/`.

## Dependencies

- Optional: [actionlint](https://github.com/rhysd/actionlint) and [zizmor](https://github.com/zizmorcore/zizmor), which find many of these problems

---

## Limit access

### Correct way

Start with read-only permissions, and add more only to the job that needs them. Prefer short-lived credentials (OIDC) to stored keys.

### Bad way

```yaml
permissions: write-all
```

## Pin actions

### Correct way

```yaml
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

### Bad way

```yaml
- uses: actions/checkout@v7
```

Someone can move a tag to different code.

## Handle text from users

### Correct way

```yaml
- run: printf '%s\n' "$TITLE"
  env:
    TITLE: ${{ github.event.pull_request.title }}
```

### Bad way

```yaml
- run: echo "${{ github.event.pull_request.title }}"
```

A title can contain shell commands. For the same reason, never use `pull_request_target` to run code from a pull request.

---

## Examples

```yaml
permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
```

---

## Verification

```bash
actionlint
zizmor .github/workflows/
```

## Troubleshooting

| Problem                                                    | Solution                                     |
| ---------------------------------------------------------- | -------------------------------------------- |
| A step fails with `Resource not accessible by integration` | Give that job the one permission it needs.   |
| A pinned action is out of date                             | Let Renovate update the SHA and its comment. |

## Related

- [GitHub Actions](./writing-github-workflows.md): Check every pull request automatically.
- [Renovate](./configuring-renovate.md): Get a pull request when one of your dependencies has an update.
