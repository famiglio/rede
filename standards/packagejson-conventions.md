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
  "lint": "pnpm run .cmd:eslint .",
  "lint:fix": "pnpm run .cmd:eslint --fix .",
  "lint:fix:js": "pnpm run .cmd:eslint --fix \"**/*.js\""
}
```

Bad:

```json
{
  "lint:js:fix": "pnpm run .cmd:eslint --fix \"**/*.js\"",
  "lintMarkdown": "pnpm run .cmd:eslint \"**/*.md\""
}
```

### `hidden-scripts`

A script that only other scripts call **must** start with a dot, in one of these forms:

| Form                    | What it runs                                       | Example                       |
| ----------------------- | -------------------------------------------------- | ----------------------------- |
| `.cmd:<tool>`           | A tool, with the flags that every use of it shares | `.cmd:eslint`                 |
| `.script:<script-name>` | A file in `scripts/`, named after the file         | `.script:update-node-version` |

**Why:** pnpm hides these scripts from the list and refuses to run them directly, so people see only the scripts that are for them.

Good:

```json
{
  ".cmd:eslint": "pnpm exec eslint --no-warn-ignored",
  ".script:update-node-version": "node scripts/update-node-version.ts --lts"
}
```

Bad:

```json
{
  "eslint-base": "pnpm exec eslint --no-warn-ignored",
  "run-update-node-version": "node scripts/update-node-version.ts --lts"
}
```

### `central-commands`

A public script **must** call the hidden script of its tool or file, and add only its own arguments. It **must not** repeat the command or the shared flags.

**Why:** each command is written once. To change a flag, the tool or the path of a file, you edit one line, and no script is forgotten.

Good:

```json
{
  ".cmd:eslint": "pnpm exec eslint --no-warn-ignored",
  ".script:update-node-version": "node scripts/update-node-version.ts --lts",
  "lint": "pnpm run .cmd:eslint .",
  "lint:fix": "pnpm run .cmd:eslint --fix .",
  "update:check:version:node": "pnpm run .script:update-node-version",
  "update:version:node": "pnpm run .script:update-node-version --update"
}
```

Bad, because the two scripts already have different flags:

```json
{
  "lint": "eslint --no-warn-ignored .",
  "lint:fix": "eslint --fix ."
}
```

### `check-by-default`

A `lint`, `fmt` or `validate` script without a modifier **must not** change files, and must fail when it finds a problem.

**Why:** people and CI can run it without risk.

Good:

```json
{ "fmt": "pnpm run .cmd:prettier . --check" }
```

Bad:

```json
{ "fmt": "pnpm run .cmd:prettier . --write" }
```

### `marked-changes`

The name of a script that changes files **must** say so, in one of two ways:

- When the action only checks, such as `lint` or `fmt`, add the `fix` modifier: `fmt:fix`.
- When the action itself means a change, such as `update`, add nothing. The script that only checks then has the `check` modifier: `update:check:version:node`.

**Why:** the name warns people before their files change.

Good:

```json
{
  "fmt:fix": "pnpm run .cmd:prettier . --write",
  "update:version:node": "pnpm run .script:update-node-version --update",
  "update:check:version:node": "pnpm run .script:update-node-version"
}
```

Bad:

```json
{
  "clean-code": "pnpm run .cmd:prettier . --write",
  "version:node": "pnpm run .script:update-node-version --update"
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
  "lint:types": "pnpm run .cmd:tsc",
  "validate:config:lefthook": "pnpm run .cmd:lefthook validate"
}
```

Bad:

```json
{ "lint:tsc": "pnpm run .cmd:tsc" }
```

### `no-command-names`

A script **must not** have the name of a package manager command, such as `install`, `publish` or `version`.

**Why:** the package manager may run it at the wrong time, or run its own command instead.

Good:

```json
{ "update:check:version:node": "pnpm run .script:update-node-version" }
```

Bad:

```json
{ "version": "pnpm run .script:update-node-version" }
```

### `sorted-by-tool`

A formatter **must** sort `package.json`, such as Prettier with `prettier-plugin-packagejson`.

**Why:** nobody spends time on the order, and two changes rarely touch the same line.

Good: the formatter sorts the file on every commit.

Bad: people sort the scripts by hand, each in their own way.

## Exceptions

Scripts that the package manager runs by itself, such as `prepare`, keep the name that it requires.
