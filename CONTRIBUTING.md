# Contributing to rede

Thank you for helping. Rede follows its own standards, in
[`standards/`](standards/): this page is the short version, with links to the
requirements. People and AI agents follow the same steps.

By taking part, you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).
Report security problems privately, as [SECURITY.md](SECURITY.md) says.

## Set up

You need Git, the [GitHub CLI](https://cli.github.com/), the Node.js version
in [`.nvmrc`](.nvmrc), and pnpm. You should also install the CodeRabbit and
Socket CLIs. [Development tools](docs/development-tools.md) says how to install
each tool, and lists the scripts that run them. [GitHub apps](docs/github-apps.md)
lists the apps that run on every pull request.

```sh
gh repo clone famiglio/rede
cd rede
pnpm install
```

`pnpm install` also installs the Git hooks, which fix and check the staged
files and the commit message.

## Start from an issue

Every change starts from a GitHub issue
([issue workflow](standards/issue-workflow.md)):

- Open an issue with one of the forms: a task, a bug report, a change to a
  standard or skill, or a plan.
- A request of more than one step becomes a **plan**: one issue for each
  step, listed in a plan issue (IW-3).
- A request with one step needs no separate plan issue; keep the issue as the plan.
- Work on one branch per plan, from an up-to-date `main`, named
  `<type>/<issue>-<slug>`, such as `docs/43-workflow-standards` (IW-5).

## Commit

- One logical change per commit, with the paths staged by name
  ([git commits](standards/git-commits.md)). Never skip the hooks.
- Messages follow Conventional Commits, with the emoji of the type after the
  colon, such as `docs: 📖 add the naming standard`
  ([commit messages](standards/commit-messages.md)). `pnpm commit` asks the
  questions and writes the message.
- Push after each issue, and tick it in the plan (IW-7).

## Check

| Command               | What it does                           |
| --------------------- | -------------------------------------- |
| `pnpm lint+fmt:check` | Every check, without changing files    |
| `pnpm lint+fmt:fix`   | Fixes what ESLint and Prettier can fix |
| `pnpm test`           | Runs the tests                         |
| `pnpm lint:standards` | Checks the standards                   |
| `pnpm lint:skills`    | Checks the skills                      |
| `pnpm review`         | Reviews your changes with CodeRabbit   |

Say which checks you ran in the pull request, and never write that a check
passed when it did not run (PR-4).

## Open a pull request

- Open a draft pull request after the first push. Fill in the template: the
  plan, a `Closes #N` line for each issue, why, what changed, and the checks
  (IW-8, PR-3).
- The title becomes the commit on `main`, so it follows Conventional Commits
  too (CM-9).
- Add a changeset in `.changeset/` when the pull request changes the plugin
  for its users, such as a standard or a skill (RL-8). changeset-bot comments
  when there is none; ignore it for tests, CI or internal documentation.
  [Releasing](docs/releasing.md) says how to write one.
- Mark it ready when its issues are done and the checks pass (IW-11). The
  required checks are Standards, Skills, Code quality and tests, PR title,
  Workflows and Validate plugin.
- Pull requests are squash-merged, and only a maintainer merges them, never
  an agent (IW-12).

See [pull requests](standards/pull-requests.md) for the review comments.

## Write standards and skills

- Standards are the source: skills cite their requirement IDs, such as
  `NM-7`, instead of copying them. Requirement IDs are never renumbered.
- Write a standard with the `write-standards` skill, and a skill with the
  `write-skills` skill. Both follow the
  [documentation](standards/documentation.md) standard.
- Decisions that are hard to reverse get an ADR in
  [`docs/adr/`](docs/adr/).

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE).
