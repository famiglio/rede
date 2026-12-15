# Set up a development environment

A step-by-step guide to set up rede on your computer, so that you can change it and contribute back.

## Step 1: Install the tools

1. Install [Git](https://git-scm.com/downloads).
2. Install Node.js, in the version that [`.nvmrc`](../.nvmrc) names. With [nvm](https://github.com/nvm-sh/nvm), you can do it after Step 2: run `nvm install` in the repository.
3. Install [pnpm](https://pnpm.io/installation). The version that rede uses is in the `packageManager` field of [`package.json`](../package.json), and pnpm switches to it by itself.
4. Install the [GitHub CLI](https://cli.github.com/) (`gh`), and sign in with `gh auth login`. You use it to open issues and pull requests from the terminal.

## Step 2: Fork and clone the repository

Go to <https://github.com/famiglio/rede> and click **Fork**. Then clone your fork, with your GitHub username in place of `YOUR_USERNAME`:

```sh
git clone https://github.com/YOUR_USERNAME/rede.git
cd rede
```

If you can push to `famiglio/rede`, clone it directly and skip Step 3.

## Step 3: Add the upstream remote

The _upstream_ is the main repository. Add it, so that you can pull the latest changes:

```sh
git remote add upstream https://github.com/famiglio/rede.git
```

To update your `main` branch later:

```sh
git switch main
git pull --ff-only upstream main
```

## Step 4: Install the dependencies

```sh
pnpm install
```

This also installs the Git hooks. They reinstall the dependencies for you when a merge or a change of branch updates `pnpm-lock.yaml`.

## Step 5: Run the checks

```sh
pnpm lint+fmt:check
```

On a fresh clone of `main`, the command ends without errors. If it fails, check that `node --version` matches `.nvmrc`, then run `pnpm install` again.

## Step 6: Set up your editor (optional)

In Visual Studio Code, open the repository and accept the recommended extensions. The shared settings format a file with Prettier when you save it, and show ESLint problems as you type.

## Reference

### Scripts

Run a script with `pnpm <script>`:

| Script               | What it does                                                                                   | Changes files |
| -------------------- | ---------------------------------------------------------------------------------------------- | ------------- |
| `lint+fmt:check`     | Runs `lint`, then `fmt`                                                                        | No            |
| `lint+fmt:fix`       | Runs `lint:fix`, then `fmt:fix`                                                                | Yes           |
| `lint`               | Checks every file that ESLint supports                                                         | No            |
| `lint:fix`           | Fixes what ESLint can fix                                                                      | Yes           |
| `fmt`                | Checks the format with Prettier                                                                | No            |
| `fmt:fix`            | Formats every file with Prettier                                                               | Yes           |
| `lint:types`         | Checks the types of every TypeScript file, tests included                                      | No            |
| `validate:configs`   | Checks that the configuration files of the tools are valid                                     | No            |
| `validate:plugin`    | Checks the plugin with Claude Code (`claude`) and Antigravity (`agy`), which must be installed | No            |
| `validate:skills`    | Checks every `SKILL.md` in `skills/` against the [skills standard](../standards/skills.md)     | No            |
| `version:check`      | Runs every `version:check:<target>` script                                                     | No            |
| `version:fix`        | Runs every `version:fix:<target>` script, one at a time                                        | Yes           |
| `version:check:node` | Checks that `.nvmrc` and `engines.node` have the latest release of their Node.js major         | No            |
| `version:fix:node`   | Updates both, within the same major                                                            | Yes           |
| `version:check:pnpm` | Checks that `packageManager` has the latest release of its pnpm major                          | No            |
| `version:fix:pnpm`   | Updates it with `pnpm self-update`, within the same major                                      | Yes           |
| `test`               | Runs the tests                                                                                 | No            |
| `test:coverage`      | Runs the tests, and shows how much of the scripts they cover                                   | No            |
| `lint:commit`        | Checks the messages of the commits that are not in `origin/main` yet                           | No            |
| `commit`             | Asks questions, writes the commit message, and commits the staged files                        | No            |

The two `version` scripts for Node.js look only at LTS releases. Add `--allow-major` to move to the newest LTS major. `engines.node` holds only the major, such as `>=26`; `.nvmrc` holds the exact version.

`version:fix:pnpm` also updates `pnpm-lock.yaml`, and the pnpm of your computer. It never moves to a newer major: a person decides that, after reading the release notes, and adds `--allow-major`.

`validate:plugin:claude` and `validate:plugin:agy` check the plugin with only one of the two agents.

`lint:js`, `lint:json`, `lint:md` and `lint:shell` check one kind of file. To fix it, put `fix` before the kind, as in `lint:fix:md`. The [package.json standard](../standards/packagejson.md) explains the names.

### Git hooks

| Hook                             | What it does                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------------- |
| `pre-commit`                     | Fixes the staged files with ESLint and Prettier, and adds the fixes to the commit       |
| `commit-msg`                     | Checks the message against [Conventional Commits](https://www.conventionalcommits.org/) |
| `post-merge` and `post-checkout` | Run `pnpm install` when `pnpm-lock.yaml` changed                                        |

When a hook blocks a commit, fix the problem that it reports, stage the files, and commit again.

### Workflow

1. Create a branch from an up-to-date `main`.
2. Make the change, and run `pnpm lint+fmt:fix`.
3. Stage the files and run `pnpm commit`, or write the message yourself, such as `docs: add a setup guide`.
4. Push the branch and open a pull request. GitHub runs the lint, type and format checks, and the tests.

[Work on an issue](../standards/work-on-issue.md) and [Pull requests](../standards/pull-requests.md) have all the rules for these steps. [Architecture](../ARCHITECTURE.md) explains what each file and folder is for.
