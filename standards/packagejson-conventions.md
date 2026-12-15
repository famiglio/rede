---
summary: The scripts of package.json share one naming pattern, so that anyone can guess a command and know whether it changes files.
---

# package.json conventions

The `scripts` of every `package.json` follow the same pattern. Someone who knows one project can guess the commands of the others, and the name says whether a script changes files.

## Rules

### `action-modifier-target`

A script name **must** have the form `action[:modifier][:target]`, in lowercase, with `:` between the parts and `-` between the words of one part.

| Part     | What it says                                           | Examples                      |
| -------- | ------------------------------------------------------ | ----------------------------- |
| Action   | What the script does, as a verb                        | `lint`, `test`, `update`      |
| Modifier | Whether it checks or fixes                             | `check`, `fix`                |
| Target   | Which files or things it covers. It can have two parts | `js`, `types`, `version:node` |

**Why:** with one order, people can guess a name instead of looking for it.

Good:

```json
{
  "lint": "eslint .",
  "lint:fix": "eslint --fix .",
  "lint:fix:js": "eslint --fix \"**/*.js\""
}
```

Bad:

```json
{
  "lint:js:fix": "eslint --fix \"**/*.js\"",
  "lintMarkdown": "eslint \"**/*.md\""
}
```

### `check-by-default`

A `lint`, `fmt` or `validate` script without a modifier **must not** change files, and must fail when it finds a problem.

**Why:** people and CI can run it without risk.

Good:

```json
{ "fmt": "prettier . --check" }
```

Bad:

```json
{ "fmt": "prettier . --write" }
```

### `marked-changes`

The name of a script that changes files **must** say so, in one of two ways:

- When the action only checks, such as `lint` or `fmt`, add the `fix` modifier: `fmt:fix`.
- When the action itself means a change, such as `update`, add nothing. The script that only checks then has the `check` modifier: `update:check:version:node`.

**Why:** the name warns people before their files change.

Good:

```json
{
  "fmt:fix": "prettier . --write",
  "update:version:node": "node scripts/update-node-version.ts --update",
  "update:check:version:node": "node scripts/update-node-version.ts"
}
```

Bad:

```json
{
  "clean-code": "prettier . --write",
  "version:node": "node scripts/update-node-version.ts --update"
}
```

### `joined-actions`

A script that runs several actions **must** join their names with `+`, in the order in which they run, and end with `check` or `fix`.

**Why:** the name shows everything that runs.

Good:

```json
{ "lint+fmt:fix": "pnpm run lint:fix && pnpm run fmt:fix" }
```

Bad:

```json
{ "all": "pnpm run lint:fix && pnpm run fmt:fix" }
```

### `target-not-tool`

A target **must** name what the script checks, not the tool that it uses. A tool can be the target only when the script checks the configuration of that tool.

**Why:** the name stays right when the tool changes.

Good:

```json
{
  "lint:types": "tsc",
  "validate:config:lefthook": "lefthook validate"
}
```

Bad:

```json
{ "lint:tsc": "tsc" }
```

### `internal-scripts`

A script that only other scripts call **must** start with a dot: `.cmd:<tool>` for a tool, and `.script:<script-name>` for a file in `scripts/`.

**Why:** pnpm hides these scripts, so people see only the ones for them. The flags that every use shares are written once.

Good:

```json
{
  ".cmd:eslint": "pnpm exec eslint --no-warn-ignored",
  "lint": "pnpm run .cmd:eslint .",
  "lint:fix": "pnpm run .cmd:eslint --fix ."
}
```

Bad:

```json
{
  "eslint-base": "pnpm exec eslint --no-warn-ignored",
  "lint": "pnpm run eslint-base ."
}
```

### `no-command-names`

A script **must not** have the name of a package manager command, such as `install`, `publish` or `version`.

**Why:** the package manager may run it at the wrong time, or run its own command instead.

Good:

```json
{ "update:check:version:node": "node scripts/update-node-version.ts" }
```

Bad:

```json
{ "version": "node scripts/update-node-version.ts" }
```

### `sorted-by-tool`

A formatter **must** sort `package.json`, such as Prettier with `prettier-plugin-packagejson`.

**Why:** nobody spends time on the order, and two changes rarely touch the same line.

Good: the formatter sorts the file on every commit.

Bad: people sort the scripts by hand, each in their own way.

## Exceptions

Scripts that the package manager runs by itself, such as `prepare`, keep the name that it requires.
