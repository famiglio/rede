---
id: configuring-lefthook
description: 'Run checks automatically when you commit.'
labels: [tooling, git, quality]
---

# Lefthook

> Run checks automatically when you commit.

---

## Purpose

With [Lefthook](https://lefthook.dev/), small problems never reach the repository. It fixes and checks the files you commit, checks the commit message, and reinstalls the dependencies when a pull changes the lock file.

## Prerequisites

- The project is a Git repository.
- The tools that the hooks run are installed.

## Dependencies

- Git 2.40 or later
- `lefthook` 2

---

## Install it

### Correct way

With the spellbook configs:

```bash
pnpm dlx @famiglio/sbx init lefthook
```

By hand, install `lefthook` and add `"prepare": "lefthook install"` to the scripts of `package.json`. Then everyone gets the hooks with `pnpm install`.

### Bad way

Adding Lefthook to a project that already uses Husky. The two tools then overwrite each other's hooks.

## Keep hooks fast

### Correct way

- Check only the files you are committing, with `{staged_files}`.
- Run the jobs in order with `piped: true`, so the formatter works on the fixed code.
- Add the fixes to the commit with `stage_fixed: true`.

### Bad way

Running the full test suite on every commit. Run it in CI instead.

## Handle a failure

### Correct way

Read the message, fix the problem, and commit again.

### Bad way

```bash
LEFTHOOK=0 git commit -m "feat: add a page"
```

This only moves the failure to CI.

---

## Examples

`lefthook.yml`:

```yaml
pre-commit:
  piped: true
  jobs:
    - name: 'lint'
      run: 'pnpm exec eslint --no-warn-ignored --fix {staged_files}'
      stage_fixed: true
    - name: 'format'
      run: 'pnpm exec prettier --ignore-unknown --write {staged_files}'
      stage_fixed: true

commit-msg:
  jobs:
    - name: 'lint:commit'
      run: 'pnpm exec commitlint --edit {1}'
```

---

## Verification

```bash
pnpm exec lefthook validate
pnpm exec lefthook run pre-commit
```

## Troubleshooting

| Problem                              | Solution                                                        |
| ------------------------------------ | --------------------------------------------------------------- |
| The hooks do not run                 | Run `pnpm exec lefthook install`.                               |
| pnpm skipped the build of `lefthook` | Add `lefthook: true` to `allowBuilds` in `pnpm-workspace.yaml`. |
| A hook is slow                       | Check only the staged files, and move slow checks to CI.        |

## Related

- [The .config folder](./using-dot-config.md): Put tool configuration in one folder, so the root of the repository stays short.
- [Commitlint](./configuring-commitlint.md): Reject commit messages that do not follow the project's format.
- [ESLint](./configuring-eslint.md): Find likely bugs and inconsistent code.
- [Prettier](./configuring-prettier.md): Format your files automatically.
- [Git commits](./committing-changes.md): Make commits that hold one logical change and are easy to review and revert.
