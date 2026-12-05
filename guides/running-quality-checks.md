---
id: running-quality-checks
description: 'Run the same checks on your machine that CI runs.'
labels: [workflow, quality]
---

# Quality checks

> Run the same checks on your machine that CI runs.

---

## Purpose

You find problems before you push, and CI fails less often.

## Prerequisites

- The dependencies are installed.
- You have looked in `package.json` for the scripts the project has.

## Dependencies

- The project's package manager, such as pnpm or npm

---

## Run the checks

### Correct way

1. After you edit, run the fixers. Then read the diff, because they can touch more files than you expect.
2. Before you commit, run the read-only checks and the tests.

| Common script   | What it does                              | Changes files? |
| --------------- | ----------------------------------------- | -------------- |
| `lint:fix`      | Fixes lint problems and formats the files | Yes            |
| `lint:check`    | Checks lint, formatting, and spelling     | No             |
| `format:check`  | Checks the formatting                     | No             |
| `lint:spelling` | Checks the spelling                       | No             |
| `lint:types`    | Checks the TypeScript types               | No             |
| `test`          | Runs the tests once                       | No             |

### Bad way

- Assuming that `lint` only reports problems. In some projects, it also fixes them.
- Saying that a check passed when you did not run it.

## Set up CI

### Correct way

Run the same read-only scripts in CI, so a green run on your computer means a green run there.

### Bad way

Commands in the workflow that do not exist in `package.json`.

---

## Examples

```bash
pnpm run lint:fix
pnpm run lint:check
pnpm run test
```

---

## Verification

```bash
pnpm run lint:check
git status --short
```

The checks pass, and nothing changed that you did not expect.

## Troubleshooting

| Problem                                | Solution                                                            |
| -------------------------------------- | ------------------------------------------------------------------- |
| The checks pass here but fail in CI    | Install with `--frozen-lockfile`, and use the same Node.js version. |
| A fixer changed files you did not edit | Commit those changes on their own, or undo them.                    |

## Related

- [CodeRabbit](./reviewing-with-coderabbit.md): Get an AI review of your branch before a person reviews it.
- [GitHub Actions](./writing-github-workflows.md): Check every pull request automatically.
- [Lefthook](./configuring-lefthook.md): Run checks automatically when you commit.
