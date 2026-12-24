# Contribute to rede

Thank you for your help. You can report a bug, suggest an idea, improve the documentation or change the code. Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Report a problem or suggest an idea

Look in the [open issues](https://github.com/famiglio/rede/issues), or [open a new one](https://github.com/famiglio/rede/issues/new/choose) with one of the forms. [Work on an issue](standards/work-on-issue.md) has the rules for writing, choosing and claiming an issue, and explains the labels.

**Never open a public issue for a security problem.** [Report it privately](SECURITY.md).

## Set up a development environment

These steps set up rede on your computer, so that you can change it and contribute back.

### Step 1: Install the tools

1. Install [Git](https://git-scm.com/downloads).
2. Install Node.js, in the version that [`.nvmrc`](.nvmrc) names. With [nvm](https://github.com/nvm-sh/nvm), you can do it after Step 2: run `nvm install` in the repository.
3. Install [pnpm](https://pnpm.io/installation). The version that rede uses is in the `packageManager` field of [`package.json`](package.json), and pnpm switches to it by itself.
4. Install the [GitHub CLI](https://cli.github.com/) (`gh`), and sign in with `gh auth login`. You use it to open issues and pull requests from the terminal.

### Step 2: Fork and clone the repository

Go to <https://github.com/famiglio/rede> and click **Fork**. Then clone your fork, with your GitHub username in place of `YOUR_USERNAME`:

```sh
git clone https://github.com/YOUR_USERNAME/rede.git
cd rede
```

If you can push to `famiglio/rede`, clone it directly and skip Step 3.

### Step 3: Add the upstream remote

The _upstream_ is the main repository. Add it, so that you can pull the latest changes:

```sh
git remote add upstream https://github.com/famiglio/rede.git
```

To update your `main` branch later:

```sh
git switch main
git pull --ff-only upstream main
```

### Step 4: Install the dependencies

```sh
pnpm install
```

This also installs the Git hooks: the install script of Lefthook does it. Do not add a `prepare` script for them, because agents such as OpenCode and Pi would run it when they install the plugin from Git. The hooks reinstall the dependencies for you when a merge or a change of branch updates `pnpm-lock.yaml`.

### Step 5: Run the checks

```sh
pnpm lint+fmt:check
```

On a fresh clone of `main`, the command ends without errors. If it fails, check that `node --version` matches `.nvmrc`, then run `pnpm install` again.

### Step 6: Set up your editor (optional)

In Visual Studio Code, open the repository and accept the recommended extensions. The shared settings format a file with Prettier when you save it, and show ESLint problems as you type.

## Make a change

1. [Set up a development environment](#set-up-a-development-environment).
2. Choose an issue and claim it, as [Work on an issue](standards/work-on-issue.md) says. A small change does not need an issue.
3. Create a branch from an up-to-date `main`, named `<type>/<issue>-<slug>`, such as `feat/14-dark-theme`, or `<type>/<slug>` without an issue.
4. Make the change. [AGENTS.md](AGENTS.md#before-you-edit) lists the standard for each kind of file, for people too.
5. Run the checks:

   ```sh
   pnpm lint+fmt:fix
   pnpm lint:types
   pnpm test
   ```

6. Stage the files, and commit them with `pnpm commit`.
7. Push the branch, and open a draft pull request. Mark it as ready when the checks pass.

[Pull requests](standards/pull-requests.md) has the rules for the branch, the description, the review and the merge.

### Add a changeset

When your change matters to the people who use rede, such as a standard or a skill that is new or different, add a changeset in the same pull request:

```sh
pnpm note:change
```

Choose how much the version grows, as [Releases](standards/releases.md#matching-version) says, and write what changes for the users. Commit the file that it creates in `.changeset/`.

A bot comments on the pull requests without a changeset. Ignore it for tests, CI and the work on this repository itself.

### Release a new version

A workflow prepares each release, and a person approves it:

1. Every Wednesday at 4:00, Italian time, the `famiglio-herald` app opens a pull request with the new version and the changelog, if `main` has changesets. GitHub can start it later. While the pull request is open, the app updates it after each push. To have it on another day, [start the release by hand](#start-a-release-by-hand).
2. Read its changelog, then merge it. The merge is the release: Claude Code installs the plugin from `main`.
3. The workflow creates the tag and the GitHub release. If it fails, run it again.
4. The tag starts a second workflow, `publish-npm.yml`. Read the files of the package in its job **Check the package**, then approve it in the `npm` environment. It publishes the package to npm, with its provenance.

The first workflow needs a `release` environment on GitHub, which only `main` can use. Its jobs get a token of the app from [Herald](https://github.com/famiglio/herald), with the [`create-herald-token`](https://github.com/famiglio/cantrips/tree/main/actions/create-herald-token) action, so the repository has no private key. The `famiglio-herald` app must be installed on the repository.

The second workflow needs an `npm` environment on GitHub, which only tags with the form `v*` can use, with a person who approves. It stores no token: on npm, the package has a trusted publisher with the repository `famiglio/rede`, the workflow `publish-npm.yml`, the environment `npm` and the allowed action `npm publish`.

### Start a release by hand

When a release cannot wait until Wednesday, start the workflow yourself. You need write access to the repository, and the [GitHub CLI](https://cli.github.com/), signed in with `gh auth login`.

1. Run this command, from any branch:

   ```sh
   pnpm start:release
   ```

   It lists the changesets of `main` on GitHub, and stops if there are none, because the workflow would open no pull request. Then it starts the workflow, waits until it ends, and prints the link of the pull request.

2. Continue from step 2 of [Release a new version](#release-a-new-version): the merge, the tag and the approval for npm are the same.

You can also start it on GitHub: in the **Actions** tab, choose **Release Plugin**, then **Run workflow**, on `main`.

Only the start is by hand. Do not change the version, create the tag or run `npm publish` yourself: [Releases](standards/releases.md) says why.

## Scripts

Run a script with `pnpm <script>`:

| Script                     | What it does                                                                                                                                                          | Changes files |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `lint+fmt:check`           | Runs `lint`, then `fmt`                                                                                                                                               | No            |
| `lint+fmt:fix`             | Runs `lint:fix`, then `fmt:fix`                                                                                                                                       | Yes           |
| `lint`                     | Checks every file that ESLint supports                                                                                                                                | No            |
| `lint:fix`                 | Fixes what ESLint can fix                                                                                                                                             | Yes           |
| `fmt`                      | Checks the format with Prettier                                                                                                                                       | No            |
| `fmt:fix`                  | Formats every file with Prettier                                                                                                                                      | Yes           |
| `lint:types`               | Checks the types of every TypeScript file, tests included                                                                                                             | No            |
| `validate:configs`         | Checks that the configuration files of the tools are valid (`.coderabbit.yaml`, `lefthook.yml`, `.github/renovate.json5`)                                             | No            |
| `validate:plugins`         | Checks the plugin with every agent that is installed: Antigravity, Auggie, Claude Code, Codex, GitHub Copilot CLI, Grok Build and Pi. It names the ones that it skips | No            |
| `validate:plugin:<agent>`  | Checks the plugin with one agent, such as `codex`, which must be installed                                                                                            | No            |
| `validate:skills`          | Checks every `SKILL.md` in `skills/` against the [skills standard](standards/skills.md)                                                                               | No            |
| `validate:standards`       | Checks the format of the [standards](standards/README.md), and that the rules that other files name exist                                                             | No            |
| `sync:standards-index`     | Checks that `standards/index.json` has the version of `package.json`, the hash of each standard, and its title, group and kinds in `standards/README.md`              | No            |
| `sync:fix:standards-index` | Writes that index again. Run it after you change a standard or `standards/README.md`                                                                                  | Yes           |
| `sync:version`             | Runs every `sync:version:<target>` script except `sync:version:plugin`                                                                                                | No            |
| `sync:fix:version`         | Runs every `sync:fix:version:<target>` script except `sync:fix:version:plugin`, one at a time                                                                         | Yes           |
| `sync:version:node`        | Checks that `.nvmrc` and `engines.node` have the latest release of their Node.js major                                                                                | No            |
| `sync:fix:version:node`    | Updates both, within the same major                                                                                                                                   | Yes           |
| `sync:version:plugin`      | Checks that the plugin manifests have the version of `package.json`                                                                                                   | No            |
| `sync:fix:version:plugin`  | Writes that version in the manifests                                                                                                                                  | Yes           |
| `sync:version:pnpm`        | Checks that `packageManager` has the latest release of its pnpm major                                                                                                 | No            |
| `sync:fix:version:pnpm`    | Updates it with `pnpm self-update`, within the same major                                                                                                             | Yes           |
| `test`                     | Runs the tests                                                                                                                                                        | No            |
| `test:coverage`            | Runs the tests, and shows how much of the scripts they cover                                                                                                          | No            |
| `lint:commit`              | Checks the messages of the commits that are not in `origin/main` yet                                                                                                  | No            |
| `commit`                   | Asks questions, writes the commit message, and commits the staged files                                                                                               | No            |
| `note:change`              | Asks questions, and writes a changeset                                                                                                                                | Yes           |
| `bump:version`             | Writes the version, the plugin manifests, `standards/index.json` and `CHANGELOG.md` from the changesets, and deletes them                                             | Yes           |
| `start:release`            | Starts the workflow that opens the version pull request, waits for it, and prints the link. See [Start a release by hand](#start-a-release-by-hand)                   | No            |

The `validate:*`, `sync:*` and `start:release` scripts run the commands of [rites](https://github.com/famiglio/rites), the shared tool of the Famiglio repositories, except `validate:plugins` and `validate:plugin:<agent>`, which run `scripts/validate-plugin.ts`, and the two for the index of the standards, which run `scripts/sync-standards-index.ts`. Its [guides](https://github.com/famiglio/rites/tree/main/docs/rites) explain each command.

`validate:configs` requires the [CodeRabbit CLI](https://docs.coderabbit.ai/cli) (`coderabbit`) for `.coderabbit.yaml`, and lets Renovate's validator run install scripts for `core-js-pure`, `dtrace-provider`, `protobufjs`, and `re2`. Renovate reads regular expressions with `re2`: without it, the check accepts some that Renovate then refuses.

`sync:version:node` and `sync:fix:version:node` look only at LTS releases. Add `--allow-major` to move to the newest LTS major. `engines.node` holds only the major, such as `>=26`; `.nvmrc` holds the exact version.

`sync:fix:version:pnpm` also updates `pnpm-lock.yaml`, and the pnpm of your computer. It never moves to a newer major: a person decides that, after reading the release notes, and adds `--allow-major`.

`bump:version` asks GitHub for the pull request of each change, so it needs a token in `GITHUB_TOKEN`, with the `read:user` and `repo:status` permissions.

`validate:plugin:claude` and `validate:plugin:agy` check the plugin with only one of the two agents.

To try your changes to the plugin in Claude Code before they are on `main`, run `claude --plugin-dir ../rede` in the folder of another project, with the path of your copy.

`lint:js`, `lint:json`, `lint:md` and `lint:shell` check one kind of file. To fix it, put `fix` before the kind, as in `lint:fix:md`. The [package.json standard](standards/packagejson.md) explains the names.

## Git hooks

| Hook                             | What it does                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------------- |
| `pre-commit`                     | Fixes the staged files with ESLint and Prettier, and adds the fixes to the commit       |
| `commit-msg`                     | Checks the message against [Conventional Commits](https://www.conventionalcommits.org/) |
| `post-merge` and `post-checkout` | Run `pnpm install` when `pnpm-lock.yaml` changed                                        |

When a hook blocks a commit, fix the problem that it reports, stage the files, and commit again.

## What we look for

- **One topic for each pull request.**
- **A clear title.** It must follow [Conventional Commits](https://www.conventionalcommits.org/), such as `docs: add a setup guide`, because it becomes the commit on `main`.
- **Tests** for new behavior and for each bug that you fix, as [Testing](standards/testing.md) says.
- **Documentation in the same pull request** as the change that it describes, written as [Documentation](standards/documentation.md) says.

A maintainer reviews the pull request and merges it with a squash merge. CodeRabbit, an AI reviewer, may comment too: if you think that it is wrong, say why and move on.

## Use AI tools

You can use an AI agent. Agents read [`AGENTS.md`](AGENTS.md) for the rules of this repository. You are responsible for what you submit, so read and understand every line before you ask for a review.

## License

Your contributions are published under the [MIT license](LICENSE) of this repository.
