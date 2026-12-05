# Standards

These standards explain the conventions in Rede to people. The links after each one open the skill and the rule that agents follow.

## Workflow

- [Development workflow](./planning-work-in-issues.md): Plan work as GitHub issues and pull requests, so anyone can resume it. ([skill](../skills/planning-work-in-issues/SKILL.md), [rule](../rules/issue-workflow.md))
- [Git commits](./committing-changes.md): Make commits that hold one logical change and are easy to review and revert. ([skill](../skills/committing-changes/SKILL.md), [rule](../rules/atomic-commits.md))
- [Conventional commits](./writing-commit-messages.md): Write commit messages in one format that people and tools can read. ([skill](../skills/writing-commit-messages/SKILL.md), [rule](../rules/commit-messages.md))
- [Pull requests and reviews](./reviewing-pull-requests.md): Open small pull requests, and review them with clear, labeled comments. ([skill](../skills/reviewing-pull-requests/SKILL.md), [rule](../rules/pull-requests.md))
- [Quality checks](./running-quality-checks.md): Run the same checks on your machine that CI runs. ([skill](../skills/running-quality-checks/SKILL.md), [rule](../rules/quality-checks.md))
- [Repository hygiene](./auditing-repositories.md): Keep a repository easy to clone, set up, and understand. ([skill](../skills/auditing-repositories/SKILL.md), [rule](../rules/repository-baseline.md))
- [Architecture decision records](./writing-adrs.md): Record why you made an important technical choice. ([skill](../skills/writing-adrs/SKILL.md), [rule](../rules/architecture-decisions.md))
- [Versions and changelogs](./versioning-releases.md): Choose version numbers and write changelogs that tell people if an update is safe. ([skill](../skills/versioning-releases/SKILL.md), [rule](../rules/versioning.md))
- [commitizen](./versioning-with-commitizen.md): Let the commit messages decide the next version, and update every file that holds it. ([skill](../skills/versioning-with-commitizen/SKILL.md))
- [Changesets](./versioning-with-changesets.md): Write release notes in each pull request, and let Changesets update the versions. ([skill](../skills/versioning-with-changesets/SKILL.md))
- [Releasing to PyPI](./publishing-to-pypi.md): Check a Python package before you publish it, and publish it from CI without tokens. ([skill](../skills/publishing-to-pypi/SKILL.md))
- [Releasing to npm](./publishing-to-npm.md): Check an npm package before you publish it, and publish it safely. ([skill](../skills/publishing-to-npm/SKILL.md))
- [Dependency updates](./updating-dependencies.md): Update dependencies in small, regular steps. ([skill](../skills/updating-dependencies/SKILL.md))

## Agents and documentation

- [Agent skills](./writing-agent-skills.md): Write skills that agents choose at the right moment and follow without guessing. ([skill](../skills/writing-agent-skills/SKILL.md))
- [Agent rules](./writing-agent-rules.md): Write rules that agents follow in every matching session. ([skill](../skills/writing-agent-rules/SKILL.md))
- [Standards](./writing-standards.md): Write a standard that explains a convention to people. ([skill](../skills/writing-standards/SKILL.md))
- [Project docs](./writing-docs.md): Document a project in docs/, and record how it applies the standards. ([skill](../skills/writing-docs/SKILL.md))
- [Agent plugins](./writing-agent-plugins.md): Package skills and rules as one plugin for every agent. ([skill](../skills/writing-agent-plugins/SKILL.md))
- [AGENTS.md](./writing-agents-md.md): Give every coding agent one short entry point to the project. ([skill](../skills/writing-agents-md/SKILL.md))

## Code

- [Accessibility](./building-accessible-interfaces.md): Build interfaces that work with a keyboard, a screen reader, or high zoom. ([skill](../skills/building-accessible-interfaces/SKILL.md), [rule](../rules/accessibility.md))
- [API errors](./handling-api-errors.md): Return every API error in the same format. ([skill](../skills/handling-api-errors/SKILL.md), [rule](../rules/api-errors.md))
- [Errors in TypeScript](./handling-typescript-errors.md): Handle errors without losing their original cause. ([skill](../skills/handling-typescript-errors/SKILL.md), [rule](../rules/typescript-errors.md))
- [Application configuration](./configuring-twelve-factor-apps.md): Keep settings that change between environments outside the code. ([skill](../skills/configuring-twelve-factor-apps/SKILL.md), [rule](../rules/runtime-configuration.md))
- [Logging](./writing-structured-logs.md): Write logs as JSON, so you can search and filter them. ([skill](../skills/writing-structured-logs/SKILL.md), [rule](../rules/logging.md))
- [TypeScript modules](./writing-typescript-modules.md): Write imports and types that work with modern Node.js. ([skill](../skills/writing-typescript-modules/SKILL.md), [rule](../rules/typescript-modules.md))
- [Code comments with JSDoc](./writing-jsdoc.md): Document the code you export, so people can read it in their editor. ([skill](../skills/writing-jsdoc/SKILL.md), [rule](../rules/jsdoc.md))
- [Publishing to JSR](./publishing-to-jsr.md): Write exports that JSR can publish without slow type checks. ([skill](../skills/publishing-to-jsr/SKILL.md), [rule](../rules/jsr.md))
- [File names](./naming-files.md): Name files in lowercase, with hyphens between words. ([skill](../skills/naming-files/SKILL.md), [rule](../rules/file-names.md))
- [Script names](./naming-scripts.md): Name scripts in one pattern, so people can guess them. ([skill](../skills/naming-scripts/SKILL.md), [rule](../rules/script-names.md))

## Security

- [Input validation](./validating-input.md): Check data when it enters your system, so the rest of the code can trust it. ([skill](../skills/validating-input/SKILL.md), [rule](../rules/input-validation.md))
- [Secrets](./managing-secrets.md): Keep passwords, keys, and tokens out of Git, logs, and the browser. ([skill](../skills/managing-secrets/SKILL.md), [rule](../rules/secrets.md))
- [Supply chain security](./securing-dependencies.md): Reduce the risk that comes from the packages you install. ([skill](../skills/securing-dependencies/SKILL.md), [rule](../rules/supply-chain.md))
- [GitHub Actions security](./securing-github-actions.md): Give workflows only the access they need. ([skill](../skills/securing-github-actions/SKILL.md), [rule](../rules/github-actions-security.md))

## Tools

- [CodeRabbit](./reviewing-with-coderabbit.md): Get an AI review of your branch before a person reviews it. ([skill](../skills/reviewing-with-coderabbit/SKILL.md))
- [Commitlint](./configuring-commitlint.md): "Reject commit messages that do not follow the project's format." ([skill](../skills/configuring-commitlint/SKILL.md))
- [CSpell](./configuring-cspell.md): Find spelling mistakes in code and documentation. ([skill](../skills/configuring-cspell/SKILL.md))
- [czg](./configuring-czg.md): Answer a few questions and get a commit message in the right format. ([skill](../skills/configuring-czg/SKILL.md))
- [Docker](./writing-dockerfiles.md): Build container images that are small, repeatable, and do not run as root. ([skill](../skills/writing-dockerfiles/SKILL.md))
- [The .config folder](./using-dot-config.md): Put tool configuration in one folder, so the root of the repository stays short. ([skill](../skills/using-dot-config/SKILL.md))
- [dotenvx](./encrypting-env-files.md): Encrypt `.env` files, so you can commit them and share them with your team. ([skill](../skills/encrypting-env-files/SKILL.md))
- [EditorConfig](./configuring-editorconfig.md): Give everyone the same indentation and line endings in any editor. ([skill](../skills/configuring-editorconfig/SKILL.md))
- [ESLint](./configuring-eslint.md): Find likely bugs and inconsistent code. ([skill](../skills/configuring-eslint/SKILL.md))
- [Git settings](./configuring-git.md): Set up Git once on each computer, so it works the same way everywhere. ([skill](../skills/configuring-git/SKILL.md))
- [Git attributes](./writing-gitattributes.md): Store every text file with the same line endings, whatever system people use. ([skill](../skills/writing-gitattributes/SKILL.md))
- [GitHub Actions](./writing-github-workflows.md): Check every pull request automatically. ([skill](../skills/writing-github-workflows/SKILL.md))
- [Workflow names](./naming-github-workflows.md): Name a GitHub Actions workflow after what it does. ([skill](../skills/naming-github-workflows/SKILL.md), [rule](../rules/workflow-names.md))
- [Ignored files](./writing-gitignore.md): Keep dependencies, build output, secrets, and logs out of the repository. ([skill](../skills/writing-gitignore/SKILL.md))
- [Monorepo structure](./structuring-monorepos.md): Give every package of a monorepo the same shape, and keep the root for shared tools. ([skill](../skills/structuring-monorepos/SKILL.md))
- [New Node.js projects](./bootstrapping-node-projects.md): Start every Node.js project with the same tools and checks. ([skill](../skills/bootstrapping-node-projects/SKILL.md))
- [New Python projects](./bootstrapping-python-projects.md): Start every Python project with the same tools and checks. ([skill](../skills/bootstrapping-python-projects/SKILL.md))
- [Lefthook](./configuring-lefthook.md): Run checks automatically when you commit. ([skill](../skills/configuring-lefthook/SKILL.md))
- [Playwright](./testing-with-playwright.md): Test your application in a real browser, the way a person uses it. ([skill](../skills/testing-with-playwright/SKILL.md))
- [pnpm](./managing-pnpm-dependencies.md): Install JavaScript packages, and manage projects that contain several packages. ([skill](../skills/managing-pnpm-dependencies/SKILL.md))
- [Python with pnpm](./managing-python-with-pnpm.md): Install the Python tools of a Node.js repository with the same pnpm install. ([skill](../skills/managing-python-with-pnpm/SKILL.md))
- [Prettier](./configuring-prettier.md): Format your files automatically. ([skill](../skills/configuring-prettier/SKILL.md))
- [Renovate](./configuring-renovate.md): Get a pull request when one of your dependencies has an update. ([skill](../skills/configuring-renovate/SKILL.md))
- [Ruff](./configuring-ruff.md): Find likely bugs in Python code, and format it the same way everywhere. ([skill](../skills/configuring-ruff/SKILL.md))
- [Spellbook](./configuring-spellbook.md): Set up the shared Famiglio configurations in one command. ([skill](../skills/configuring-spellbook/SKILL.md))
- [Turborepo](./configuring-turborepo.md): Run scripts across a monorepo in the right order, and skip work that is already done. ([skill](../skills/configuring-turborepo/SKILL.md))
- [TypeScript](./configuring-typescript.md): Use strict settings, and separate checking, building, and testing. ([skill](../skills/configuring-typescript/SKILL.md))
- [pytest](./testing-with-pytest.md): Run fast, isolated tests for your Python code. ([skill](../skills/testing-with-pytest/SKILL.md))
- [uv](./configuring-uv.md): Install the same Python and the same packages on every computer and in CI. ([skill](../skills/configuring-uv/SKILL.md))
- [Vitest](./testing-with-vitest.md): Run fast tests for your TypeScript code. ([skill](../skills/testing-with-vitest/SKILL.md))
- [VS Code](./configuring-vscode.md): Share the same editor settings with everyone on the project. ([skill](../skills/configuring-vscode/SKILL.md))
