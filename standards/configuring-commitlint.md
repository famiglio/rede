---
id: configuring-commitlint
description: "Reject commit messages that do not follow the project's format."
labels: [tooling, git]
---

# Commitlint

> Reject commit messages that do not follow the project's format.

---

## Purpose

[Commitlint](https://commitlint.js.org/) checks each commit message before it enters the history. For the format, see [Conventional commits](./writing-commit-messages.md).

## Prerequisites

- The project has a `package.json`.

## Dependencies

- `@commitlint/cli` 21
- `@commitlint/config-conventional` 21
- Optional: `@famiglio/commitlint-config`, with the Famiglio rules

---

## Install it

### Correct way

With the spellbook configs:

```bash
pnpm dlx @famiglio/sbx init commitlint
```

By hand:

```bash
pnpm add -D @famiglio/commitlint-config @commitlint/cli @commitlint/config-conventional
```

`commitlint.config.mjs`:

```js
export { default } from '@famiglio/commitlint-config';
```

| Rule            | `@famiglio/commitlint-config`                                                                |
| --------------- | -------------------------------------------------------------------------------------------- |
| Types           | `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build`, `revert` |
| Scopes          | `release` and the names of the workspace packages                                            |
| Header length   | 72 characters                                                                                |
| Body and footer | 100 characters per line                                                                      |

Without a workspace, `release` is the only scope. Leave the scope out instead.

### Bad way

Keeping two configurations, such as `commitlint.config.mjs` and a `commitlint` field in `package.json`. Only one of them is used.

## List scopes with slashes

### Correct way

```js
'scope-enum': [2, 'always', { scopes: ['@acme/ui', '@acme/api'], delimiters: [','] }],
```

### Bad way

Keeping the default delimiters. Commitlint then splits `feat(@acme/ui,@acme/api): …` at the slashes, and rejects it.

## Run it

### Correct way

- Run it from a `commit-msg` hook, so every commit is checked. Use the hook manager that the project already has: with Lefthook, add the job below; with Husky, write `pnpm exec commitlint --edit "$1"` in `.husky/commit-msg`.
- In CI, check the pull request title when pull requests are squash-merged: the title becomes the commit message.

### Bad way

Checking only the commits of a pull request that is then squash-merged. The message on the main branch is the title, which nobody checked.

---

## Examples

The hook in `lefthook.yml`:

```yaml
commit-msg:
  jobs:
    - name: 'lint:commit'
      run: 'pnpm exec commitlint --edit {1} --verbose'
```

A step that checks the pull request title in GitHub Actions:

```yaml
- name: Check the pull request title
  env:
    TITLE: ${{ github.event.pull_request.title }}
  run: printf '%s\n' "$TITLE" | pnpm exec commitlint --verbose
```

---

## Verification

```bash
pnpm exec commitlint --last --verbose
printf '%s\n' 'Added some stuff.' | pnpm exec commitlint
```

The first command passes, and the second one fails.

## Troubleshooting

| Problem                                  | Solution                                                             |
| ---------------------------------------- | -------------------------------------------------------------------- |
| `scope must be one of [...]`             | Use an allowed scope, or leave it out.                               |
| `subject must not be sentence-case`      | Start the summary with a lowercase letter.                           |
| Nothing happens when you commit          | Install the Git hook, for example with `pnpm exec lefthook install`. |
| A new package is not accepted as a scope | Check that its `package.json` has a `name`, then run `pnpm install`. |

## Related

- [Conventional commits](./writing-commit-messages.md): Write commit messages in one format that people and tools can read.
- [Git commits](./committing-changes.md): Make commits that hold one logical change and are easy to review and revert.
