# package.json conventions

How rede applies the [package.json standard](../standards/packagejson-conventions.md), which has the rules for the names of the scripts. This page has only what is specific to this repository.

## Actions

| Action     | What it does                                                                     |
| ---------- | -------------------------------------------------------------------------------- |
| `lint`     | Analyzes files, or commit messages, and reports problems                         |
| `fmt`      | Checks the format of the files                                                   |
| `commit`   | Helps to write a commit                                                          |
| `validate` | Checks a configuration file with the tool that reads it                          |
| `update`   | Moves something to a newer version. With `check`, only says whether there is one |
| `test`     | Runs the tests with Vitest                                                       |
| `prepare`  | Runs by itself after `pnpm install`. The name is fixed by pnpm                   |

When you add a script for something else, use the common name for it, such as `build`, and add it to this table.

## What each script covers

- `lint` covers every file that the `lint:<target>` scripts cover, with two exceptions: `lint:types`, which checks the types of every TypeScript file, and `lint:commit`, which reads commits.
- `validate:configs` runs every `validate:config:*` script.

## Add a script

1. Choose the name with the standard.
2. If the script uses a new tool, add its `.cmd:<tool>` script first. If it runs a file, read [Scripts conventions](scripts-conventions.md).
3. Write the script, and put quotes around file patterns, so that the tool expands them and not the shell: `\"**/*.md\"`.
4. Run `pnpm fmt:fix` to sort it.
5. If people run the script, add it to the table in [Set up a development environment](development-environment.md#scripts).
