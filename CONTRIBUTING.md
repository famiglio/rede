# Contribute to rede

Thank you for your help. You can report a bug, suggest an idea, improve the documentation or change the code. Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Report a problem or suggest an idea

Look in the [open issues](https://github.com/famiglio/rede/issues), or [open a new one](https://github.com/famiglio/rede/issues/new/choose) with one of the forms. [Work on an issue](standards/work-on-issue.md) has the rules for writing, choosing and claiming an issue, and explains the labels.

**Never open a public issue for a security problem.** [Report it privately](docs/report-security-vulnerability.md).

## Make a change

1. [Set up a development environment](docs/development-environment.md).
2. Choose an issue and claim it, as [Work on an issue](standards/work-on-issue.md) says. A small change does not need an issue.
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

[Pull requests](standards/pull-requests.md) has the rules for the branch, the description, the review and the merge.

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
