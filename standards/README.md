# Standards

These standards explain the conventions in Rede to people. The links after each one open the skill and the rule that agents follow.

## Workflow

- [New repositories](./bootstrap-repository.md): Start a new repository with everything a Famiglio starter has, one reviewed step at a time. ([skill](../skills/bootstrap-repository/SKILL.md))
- [Development workflow](./plan-work-in-issues.md): Plan work as GitHub issues and pull requests, so anyone can resume it. ([skill](../skills/plan-work-in-issues/SKILL.md), [rule](../rules/issue-workflow.md))
- [Git commits](./commit-change.md): Make commits that hold one logical change and are easy to review and revert. ([skill](../skills/commit-change/SKILL.md), [rule](../rules/atomic-commits.md))
- [Conventional commits](./writing-commit-messages.md): Write commit messages in one format that people and tools can read. ([skill](../skills/writing-commit-messages/SKILL.md), [rule](../rules/commit-messages.md))
- [Pull requests and reviews](./review-pull-request.md): Open small pull requests, and review them with clear, labeled comments. ([skill](../skills/review-pull-request/SKILL.md), [rule](../rules/pull-requests.md))
- [Quality checks](./run-quality-checks.md): Run the same checks on your machine that CI runs. ([skill](../skills/run-quality-checks/SKILL.md), [rule](../rules/quality-checks.md))
- [Branch rulesets](./configure-branch-ruleset.md): Protect the main branch, so every change reaches it through a reviewed pull request. ([skill](../skills/configure-branch-ruleset/SKILL.md))
- [Repository hygiene](./audit-repository.md): Keep a repository easy to clone, set up, and understand. ([skill](../skills/audit-repository/SKILL.md), [rule](../rules/repository-baseline.md))
- [Architecture decision records](./write-adr.md): Record why you made an important technical choice. ([skill](../skills/write-adr/SKILL.md), [rule](../rules/architecture-decisions.md))
- [Versions and changelogs](./version-release.md): Choose version numbers and write changelogs that tell people if an update is safe. ([skill](../skills/version-release/SKILL.md), [rule](../rules/versioning.md))
- [commitizen](./version-with-commitizen.md): Let the commit messages decide the next version, and update every file that holds it. ([skill](../skills/version-with-commitizen/SKILL.md))
- [Changesets](./version-with-changesets.md): Write release notes in each pull request, and let Changesets update the versions. ([skill](../skills/version-with-changesets/SKILL.md))
- [Releasing to PyPI](./publish-to-pypi.md): Check a Python package before you publish it, and publish it from CI without tokens. ([skill](../skills/publish-to-pypi/SKILL.md))
- [Releasing to npm](./publish-to-npm.md): Check an npm package before you publish it, and publish it safely. ([skill](../skills/publish-to-npm/SKILL.md))
- [Dependency updates](./update-dependencies.md): Update dependencies in small, regular steps. ([skill](../skills/update-dependencies/SKILL.md))

## Agents and documentation

- [Agent skills](./create-agent-skill.md): Write skills that agents choose at the right moment and follow without guessing. ([skill](../skills/create-agent-skill/SKILL.md))
- [Agent rules](./create-agent-rule.md): Write rules that agents follow in every matching session. ([skill](../skills/create-agent-rule/SKILL.md))
- [Standards](./create-standard.md): Write a standard that explains a convention to people. ([skill](../skills/create-standard/SKILL.md))
- [Project docs](./write-docs.md): Document a project in docs/, and record how it applies the standards. ([skill](../skills/write-docs/SKILL.md))
- [Installing the standards](./set-up-standards.md): Install the Famiglio standards that a project follows in its docs. ([skill](../skills/set-up-standards/SKILL.md))
- [Agent plugins](./audit-agent-plugin.md): Check that a plugin gives every agent the same skills and rules, under one name and version. ([skill](../skills/audit-agent-plugin/SKILL.md))
- [AGENTS.md](./create-agents-md.md): Give every coding agent one short entry point to the project. ([skill](../skills/create-agents-md/SKILL.md))

## Code

- [Accessibility](./build-accessible-interface.md): Build interfaces that work with a keyboard, a screen reader, or high zoom. ([skill](../skills/build-accessible-interface/SKILL.md), [rule](../rules/accessibility.md))
- [API errors](./handle-api-error.md): Return every API error in the same format. ([skill](../skills/handle-api-error/SKILL.md), [rule](../rules/api-errors.md))
- [Errors in TypeScript](./handle-typescript-error.md): Handle errors without losing their original cause. ([skill](../skills/handle-typescript-error/SKILL.md), [rule](../rules/typescript-errors.md))
- [Application configuration](./configure-twelve-factor-app.md): Keep settings that change between environments outside the code. ([skill](../skills/configure-twelve-factor-app/SKILL.md), [rule](../rules/runtime-configuration.md))
- [Logging](./write-structured-logs.md): Write logs as JSON, so you can search and filter them. ([skill](../skills/write-structured-logs/SKILL.md), [rule](../rules/logging.md))
- [TypeScript modules](./writing-typescript-modules.md): Write imports and types that work with modern Node.js. ([skill](../skills/writing-typescript-modules/SKILL.md), [rule](../rules/typescript-modules.md))
- [Code comments with JSDoc](./write-jsdoc.md): Document the code you export, so people can read it in their editor. ([skill](../skills/write-jsdoc/SKILL.md), [rule](../rules/jsdoc.md))
- [File headers](./writing-file-headers.md): Start each source file with a short comment that says why it exists. ([skill](../skills/writing-file-headers/SKILL.md))
- [Publishing to JSR](./publish-to-jsr.md): Write exports that JSR can publish without slow type checks. ([skill](../skills/publish-to-jsr/SKILL.md), [rule](../rules/jsr.md))
- [File names](./naming-files.md): Name files in lowercase, with hyphens between words. ([skill](../skills/naming-files/SKILL.md), [rule](../rules/file-names.md))
- [Script names](./naming-scripts.md): Name scripts in one pattern, so people can guess them. ([skill](../skills/naming-scripts/SKILL.md), [rule](../rules/script-names.md))

## Security

- [Input validation](./validate-input.md): Check data when it enters your system, so the rest of the code can trust it. ([skill](../skills/validate-input/SKILL.md), [rule](../rules/input-validation.md))
- [Secrets](./manage-secrets.md): Keep passwords, keys, and tokens out of Git, logs, and the browser. ([skill](../skills/manage-secrets/SKILL.md), [rule](../rules/secrets.md))
- [Supply chain security](./secure-dependencies.md): Reduce the risk that comes from the packages you install. ([skill](../skills/secure-dependencies/SKILL.md), [rule](../rules/supply-chain.md))
- [GitHub Actions security](./secure-github-actions.md): Give workflows only the access they need. ([skill](../skills/secure-github-actions/SKILL.md), [rule](../rules/github-actions-security.md))

## Tools

- [CodeRabbit](./review-with-coderabbit.md): Get an AI review of your branch before a person reviews it. ([skill](../skills/review-with-coderabbit/SKILL.md))
- [CodeRabbit configuration](./configure-coderabbit.md): Let CodeRabbit review ready pull requests against the rules of your project. ([skill](../skills/configure-coderabbit/SKILL.md))
- [Commitlint](./configure-commitlint.md): "Reject commit messages that do not follow the project's format." ([skill](../skills/configure-commitlint/SKILL.md))
- [CSpell](./configure-cspell.md): Find spelling mistakes in code and documentation. ([skill](../skills/configure-cspell/SKILL.md))
- [czg](./configure-czg.md): Answer a few questions and get a commit message in the right format. ([skill](../skills/configure-czg/SKILL.md))
- [Docker](./create-dockerfile.md): Build container images that are small, repeatable, and do not run as root. ([skill](../skills/create-dockerfile/SKILL.md))
- [The .config folder](./use-dot-config.md): Put tool configuration in one folder, so the root of the repository stays short. ([skill](../skills/use-dot-config/SKILL.md))
- [dotenvx](./encrypt-env-file.md): Encrypt `.env` files, so you can commit them and share them with your team. ([skill](../skills/encrypt-env-file/SKILL.md))
- [EditorConfig](./configure-editorconfig.md): Give everyone the same indentation and line endings in any editor. ([skill](../skills/configure-editorconfig/SKILL.md))
- [ESLint](./configure-eslint.md): Find likely bugs and inconsistent code. ([skill](../skills/configure-eslint/SKILL.md))
- [Git settings](./configure-git.md): Set up Git once on each computer, so it works the same way everywhere. ([skill](../skills/configure-git/SKILL.md))
- [Git attributes](./create-gitattributes.md): Store every text file with the same line endings, whatever system people use. ([skill](../skills/create-gitattributes/SKILL.md))
- [GitHub Actions](./create-github-workflow.md): Check every pull request automatically. ([skill](../skills/create-github-workflow/SKILL.md))
- [Workflow names](./naming-github-workflows.md): Name a GitHub Actions workflow after what it does. ([skill](../skills/naming-github-workflows/SKILL.md), [rule](../rules/workflow-names.md))
- [Ignored files](./create-gitignore.md): Keep dependencies, build output, secrets, and logs out of the repository. ([skill](../skills/create-gitignore/SKILL.md))
- [Monorepo structure](./bootstrap-monorepo-with-pnpm.md): Give every package of a monorepo the same shape, and keep the root for shared tools. ([skill](../skills/bootstrap-monorepo-with-pnpm/SKILL.md))
- [New Node.js projects](./bootstrap-node-project.md): Start every Node.js project with the same tools and checks. ([skill](../skills/bootstrap-node-project/SKILL.md))
- [New Python projects](./bootstrap-python-project.md): Start every Python project with the same tools and checks. ([skill](../skills/bootstrap-python-project/SKILL.md))
- [Lefthook](./configure-lefthook.md): Run checks automatically when you commit. ([skill](../skills/configure-lefthook/SKILL.md))
- [Playwright](./test-with-playwright.md): Test your application in a real browser, the way a person uses it. ([skill](../skills/test-with-playwright/SKILL.md))
- [pnpm](./managing-dependencies-with-pnpm.md): Install JavaScript packages, and manage projects that contain several packages. ([skill](../skills/managing-dependencies-with-pnpm/SKILL.md))
- [Python with pnpm](./managing-python-dependencies-with-pnpm.md): Install the Python tools of a Node.js repository with the same pnpm install. ([skill](../skills/managing-python-dependencies-with-pnpm/SKILL.md))
- [Prettier](./configure-prettier.md): Format your files automatically. ([skill](../skills/configure-prettier/SKILL.md))
- [Renovate](./configure-renovate.md): Get a pull request when one of your dependencies has an update. ([skill](../skills/configure-renovate/SKILL.md))
- [Ruff](./configure-ruff.md): Find likely bugs in Python code, and format it the same way everywhere. ([skill](../skills/configure-ruff/SKILL.md))
- [Turborepo](./configure-turborepo.md): Run scripts across a monorepo in the right order, and skip work that is already done. ([skill](../skills/configure-turborepo/SKILL.md))
- [TypeScript](./configure-typescript.md): Use strict settings, and separate checking, building, and testing. ([skill](../skills/configure-typescript/SKILL.md))
- [pytest](./test-with-pytest.md): Run fast, isolated tests for your Python code. ([skill](../skills/test-with-pytest/SKILL.md))
- [uv](./configure-uv.md): Install the same Python and the same packages on every computer and in CI. ([skill](../skills/configure-uv/SKILL.md))
- [Vitest](./test-with-vitest.md): Run fast tests for your TypeScript code. ([skill](../skills/test-with-vitest/SKILL.md))
- [VS Code](./configure-vscode.md): Share the same editor settings with everyone on the project. ([skill](../skills/configure-vscode/SKILL.md))
