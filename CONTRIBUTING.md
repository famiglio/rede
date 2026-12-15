# Contribute to rede

Thank you for your help. You can report a bug, suggest an idea, improve the documentation or change the code. Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Report a problem or suggest an idea

Look in the [open issues](https://github.com/famiglio/rede/issues) first. If nobody has reported it, [open an issue](https://github.com/famiglio/rede/issues/new/choose) with one of the forms.

**Never open a public issue for a security problem.** [Report it privately](docs/report-security-vulnerability.md).

## Choose an issue

Use the labels of the [open issues](https://github.com/famiglio/rede/issues) to choose:

| Label                                                                              | Meaning                                          |
| ---------------------------------------------------------------------------------- | ------------------------------------------------ |
| [`good first issue`](https://github.com/famiglio/rede/labels/good%20first%20issue) | A good start if you are new to rede              |
| [`help wanted`](https://github.com/famiglio/rede/labels/help%20wanted)             | The maintainers would like someone to take it    |
| [`bug`](https://github.com/famiglio/rede/labels/bug)                               | Something does not work                          |
| [`accessibility`](https://github.com/famiglio/rede/labels/accessibility)           | A barrier for people with disabilities           |
| [`documentation`](https://github.com/famiglio/rede/labels/documentation)           | The documentation is wrong or incomplete         |
| [`enhancement`](https://github.com/famiglio/rede/labels/enhancement)               | A new feature or an improvement                  |
| [`question`](https://github.com/famiglio/rede/labels/question)                     | Needs more information before anyone works on it |

A maintainer assigns the issue to you after you claim it in a comment.

## Make a change

1. [Set up a development environment](docs/development-environment.md).
2. [Choose an issue](#choose-an-issue), and say in a comment that you are working on it. A small change does not need an issue. For a large one, wait for a maintainer to agree before you start.
3. Create a branch from an up-to-date `main`, named `<type>/<issue>-<slug>`, such as `feat/14-dark-theme`, or `<type>/<slug>` without an issue.
4. Make the change. The [documentation](docs/README.md#conventions) lists the conventions for each kind of file.
5. Run the checks:

   ```sh
   pnpm lint+fmt:fix
   pnpm lint:types
   pnpm test
   ```

6. Stage the files, and commit them with `pnpm commit`.
7. Push the branch, and open a draft pull request. Mark it as ready when the checks pass.

Two standards have all the rules: [Work on an issue](standards/work-on-issue.md) and [Pull requests](standards/pull-requests.md).

## What we look for

- **One topic for each pull request.** Put other work in another issue.
- **A clear title.** It must follow [Conventional Commits](https://www.conventionalcommits.org/), such as `docs: add a setup guide`, because it becomes the commit on `main`.
- **Tests for each script** that you add or change.
- **Documentation in the same pull request** as the change that it describes.

A maintainer reviews the pull request and merges it with a squash merge. CodeRabbit, an AI reviewer, may comment too: if you think that it is wrong, say why and move on.

## Use AI tools

You can use an AI agent. Agents read [`AGENTS.md`](AGENTS.md) for the rules of this repository. You are responsible for what you submit, so read and understand every line before you ask for a review.

## License

Your contributions are published under the [MIT license](LICENSE) of this repository.
