# package.json conventions

How to name and write the `scripts` of [`package.json`](../package.json). **Must** marks a rule, and **should** marks a rule that can have a justified exception.

## Names

A script name must follow this form:

```text
action[:modifier][:target]
```

| Part     | What it says                    | Examples                                                           |
| -------- | ------------------------------- | ------------------------------------------------------------------ |
| Action   | What the script does            | `lint`, `fmt`, `commit`                                            |
| Modifier | How it changes the action       | `fix`, `update`                                                    |
| Target   | Which files or things it covers | `js`, `json`, `md`, `shell`, `types`, `node`, `coverage`, `commit` |

- Use lowercase letters, with `:` between parts and `-` between the words of one part.
- Put the modifier **before** the target: `lint:fix:js`, not `lint:js:fix`.
- A target can have a second part that narrows it, as in `validate:config:lefthook`. `validate:configs` runs every `validate:config:*` script.

## Actions

| Action     | What it does                                                   |
| ---------- | -------------------------------------------------------------- |
| `lint`     | Analyzes files, or commit messages, and reports problems       |
| `fmt`      | Checks the format of the files                                 |
| `commit`   | Helps to write a commit                                        |
| `validate` | Checks a configuration file with the tool that reads it        |
| `version`  | Checks that a pinned version is the latest                     |
| `test`     | Runs the tests with Vitest                                     |
| `prepare`  | Runs by itself after `pnpm install`. The name is fixed by pnpm |

When you add a script for something else, use the common name for it, such as `build`, and add it to this table.

## Check, fix and update

- A script without a modifier, such as `lint` or `fmt`, only checks. It must not change files, and it must fail when it finds a problem.
- A script that changes files to fix problems must have the `fix` modifier: `lint:fix`, `fmt:fix`.
- A script that changes files to move to newer versions must have the `update` modifier: `version:update:node`.
- `lint` must cover every file that the `lint:<target>` scripts cover. `lint:commit` is the exception, because it reads commits, not files.
- `lint` does not check types. `lint:types` does, for every TypeScript file, tests included.

## Combined scripts

Join actions that run together with `+`, in the order in which they run. A combined script must say whether it checks or fixes:

- `lint+fmt:check` runs `lint`, then `fmt`.
- `lint+fmt:fix` runs `lint:fix`, then `fmt:fix`.

This is the only place where `check` is used.

## Internal scripts

A name that starts with a dot marks a script that other scripts call. pnpm does not let people run it directly.

| Form                    | What it runs                                              | Example                |
| ----------------------- | --------------------------------------------------------- | ---------------------- |
| `.cmd:<tool>`           | A command-line tool, with the flags that every use shares | `.cmd:eslint`          |
| `.script:<script-name>` | A file of this repository, named after the file           | `.script:version-node` |

Other scripts must call the internal script instead of repeating the command, and add only their own arguments:

```json
{
  ".cmd:eslint": "pnpm exec eslint --no-warn-ignored",
  "lint": "pnpm run .cmd:eslint .",
  "lint:fix": "pnpm run .cmd:eslint --fix ."
}
```

[Scripts conventions](scripts-conventions.md) says how to write the files that they run.

## Order

Do not sort `package.json` by hand. `prettier-plugin-packagejson` sorts the fields, the scripts and the dependencies when Prettier runs: on save, on commit, or with `pnpm fmt:fix`. `pnpm fmt` fails when the order is wrong.

## Add a script

1. Choose the name with the form above.
2. If the script uses a new tool, add its `.cmd:<tool>` script first.
3. Write the script, and put quotes around file patterns, so that the tool expands them and not the shell: `\"**/*.md\"`.
4. Run `pnpm fmt:fix` to sort it.
5. If people run the script, add it to the table in [Set up a development environment](development-environment.md#scripts).
