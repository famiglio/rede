# Prompts

Ready requests for an agent with the rede plugin. Each prompt starts a job of one or more skills, and says what the agent must deliver.

In Claude Code, run a prompt as a command with its values, such as `/rede:start-node-project my-lib "parse dates" library yes`. The agent asks for the values that you leave out. In other agents, paste a prompt or mention its file, such as `@prompts/setup/start-node-project.md`, then replace each `<placeholder>`. The `skills` field of each prompt lists the skills that it uses.

## Topics

### Setup

- [Start a Node.js project](./setup/start-node-project.md): Start a Node.js and TypeScript project from an empty repository, with checks, CI, and a protected main branch.
- [Start a monorepo](./setup/start-monorepo.md): Lay out a pnpm monorepo with Turborepo and Changesets, or turn a single-package repository into one.
- [Start a Python project](./setup/start-python-project.md): Start a Python project with uv, Ruff, mypy, and pytest, and the same checks as every famiglio project.
- [Adopt the standards](./setup/adopt-standards.md): Audit an existing repository, fix its baseline, and install the rede standards in its docs.

### Quality

- [Fix failing checks](./quality/fix-failing-checks.md): Run every check of the project, fix what fails at its cause, and commit each fix on its own.
- [Add tests](./quality/add-tests.md): Add isolated tests to code that has none, from the behavior that callers depend on.
- [Harden error handling](./quality/harden-error-handling.md): Find lost, swallowed, or leaked errors in a module, and fix them so each error keeps its cause and is logged once.
- [Build an accessible page](./quality/build-accessible-page.md): Build or review a web page so it meets WCAG 2.2 AA, and test it with the keyboard and an automated check.

### Security

- [Audit security](./security/audit-security.md): Audit a repository for leaked secrets, risky dependencies, and weak GitHub Actions, then fix the approved findings.
- [Respond to a leaked secret](./security/respond-to-leaked-secret.md): Contain a secret that reached Git, a log, or a bundle: revoke it first, then remove it and stop the next leak.
- [Review dependency updates](./security/review-dependency-updates.md): Review the open dependency updates, check each one, and advise which are safe to merge.

### Release

- [Prepare a release](./release/prepare-release.md): Choose the version of the next release from the changes since the last tag, and write the changelog entry for users.
- [Publish a package](./release/publish-package.md): Check the contents and metadata of a package, then publish it to npm, JSR, or PyPI from CI with provenance.

### Collaboration

- [Plan a request](./collaboration/plan-request.md): Split a request into atomic GitHub issues on one branch and one draft pull request, before any file changes.
- [Ship a change](./collaboration/ship-change.md): Deliver a change as atomic commits with checked messages, self-review it, and open a pull request that a person can merge.
- [Review an open pull request](./collaboration/review-open-pull-request.md): Review a pull request with Conventional Comments that say what blocks the merge, without changing its code.

### Documentation

- [Document a project](./documentation/document-project.md): Write or update the docs of a project: an index, the architecture, installation, releasing, and the decisions.
- [Record a decision](./documentation/record-decision.md): Write an Architecture Decision Record for a choice that is hard to reverse, with the options and the reasons.
- [Document source files](./documentation/document-source-files.md): Add file headers and JSDoc to the source files and public exports of a TypeScript package.
