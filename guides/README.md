# Guides

These guides explain the conventions in Rede to people. The links after each one open the skill and the rule that agents follow.

## Workflow

- [Development workflow](./development-workflow.md): Plan work as GitHub issues and pull requests, so anyone can resume it. ([skill](../skills/development-workflow/SKILL.md), [rule](../rules/development-workflow.md))
- [Git commits](./git-commit.md): Make commits that hold one logical change and are easy to review and revert. ([skill](../skills/git-commit/SKILL.md), [rule](../rules/git-commit.md))
- [Conventional commits](./conventional-commit.md): Write commit messages in one format that people and tools can read. ([skill](../skills/conventional-commit/SKILL.md), [rule](../rules/conventional-commit.md))
- [Pull requests and reviews](./pull-request-review.md): Open small pull requests, and review them with clear, labeled comments. ([skill](../skills/pull-request-review/SKILL.md), [rule](../rules/pull-request-review.md))
- [Quality checks](./quality-checks.md): Run the same checks on your machine that CI runs. ([skill](../skills/quality-checks/SKILL.md), [rule](../rules/quality-checks.md))
- [Repository hygiene](./repository-hygiene.md): Keep a repository easy to clone, set up, and understand. ([skill](../skills/repository-hygiene/SKILL.md), [rule](../rules/repository-hygiene.md))
- [Architecture decision records](./adr.md): Record why you made an important technical choice. ([skill](../skills/adr/SKILL.md), [rule](../rules/adr.md))
- [Versions and changelogs](./semver-and-changelog.md): Choose version numbers and write changelogs that tell people if an update is safe. ([skill](../skills/semver-and-changelog/SKILL.md), [rule](../rules/semver-and-changelog.md))
- [Changesets](./changesets.md): Write release notes in each pull request, and let Changesets update the versions. ([skill](../skills/changesets/SKILL.md))
- [Releasing to npm](./release-npm.md): Check an npm package before you publish it, and publish it safely. ([skill](../skills/release-npm/SKILL.md))
- [Dependency updates](./dependency-updates.md): Update dependencies in small, regular steps. ([skill](../skills/dependency-updates/SKILL.md))

## Code

- [Accessibility](./accessibility-wcag.md): Build interfaces that work with a keyboard, a screen reader, or high zoom. ([skill](../skills/accessibility-wcag/SKILL.md), [rule](../rules/accessibility-wcag.md))
- [API errors](./api-error-handling.md): Return every API error in the same format. ([skill](../skills/api-error-handling/SKILL.md), [rule](../rules/api-error-handling.md))
- [Errors in TypeScript](./error-handling-typescript.md): Handle errors without losing their original cause. ([skill](../skills/error-handling-typescript/SKILL.md), [rule](../rules/error-handling-typescript.md))
- [Application configuration](./configuration-12factor.md): Keep settings that change between environments outside the code. ([skill](../skills/configuration-12factor/SKILL.md), [rule](../rules/configuration-12factor.md))
- [Logging](./structured-logging.md): Write logs as JSON, so you can search and filter them. ([skill](../skills/structured-logging/SKILL.md), [rule](../rules/structured-logging.md))
- [TypeScript modules](./typescript-modules.md): Write imports and types that work with modern Node.js. ([skill](../skills/typescript-modules/SKILL.md), [rule](../rules/typescript-modules.md))
- [Code comments with JSDoc](./jsdoc.md): Document the code you export, so people can read it in their editor. ([skill](../skills/jsdoc/SKILL.md), [rule](../rules/jsdoc.md))
- [Publishing to JSR](./jsr-compatibility.md): Write exports that JSR can publish without slow type checks. ([skill](../skills/jsr-compatibility/SKILL.md), [rule](../rules/jsr-compatibility.md))
- [File names](./file-naming-conventions.md): Name files in lowercase, with hyphens between words. ([skill](../skills/file-naming-conventions/SKILL.md), [rule](../rules/file-naming-conventions.md))
- [Script names](./scripts-naming-conventions.md): Name scripts in one pattern, so people can guess them. ([skill](../skills/scripts-naming-conventions/SKILL.md), [rule](../rules/scripts-naming-conventions.md))

## Security

- [Input validation](./input-validation-boundaries.md): Check data when it enters your system, so the rest of the code can trust it. ([skill](../skills/input-validation-boundaries/SKILL.md), [rule](../rules/input-validation-boundaries.md))
- [Secrets](./secrets-management.md): Keep passwords, keys, and tokens out of Git, logs, and the browser. ([skill](../skills/secrets-management/SKILL.md), [rule](../rules/secrets-management.md))
- [Supply chain security](./supply-chain-security.md): Reduce the risk that comes from the packages you install. ([skill](../skills/supply-chain-security/SKILL.md), [rule](../rules/supply-chain-security.md))
- [GitHub Actions security](./github-actions-security.md): Give workflows only the access they need. ([skill](../skills/github-actions-security/SKILL.md), [rule](../rules/github-actions-security.md))

## Tools

- [CodeRabbit](./coderabbit.md): Get an AI review of your branch before a person reviews it. ([skill](../skills/coderabbit/SKILL.md))
- [Commitlint](./commitlint.md): "Reject commit messages that do not follow the project's format." ([skill](../skills/commitlint/SKILL.md))
- [CSpell](./cspell.md): Find spelling mistakes in code and documentation. ([skill](../skills/cspell/SKILL.md))
- [czg](./czg.md): Answer a few questions and get a commit message in the right format. ([skill](../skills/czg/SKILL.md))
- [Docker](./docker.md): Build container images that are small, repeatable, and do not run as root. ([skill](../skills/docker/SKILL.md))
- [The .config folder](./dot-config.md): Put tool configuration in one folder, so the root of the repository stays short. ([skill](../skills/dot-config/SKILL.md))
- [dotenvx](./dotenvx.md): Encrypt `.env` files, so you can commit them and share them with your team. ([skill](../skills/dotenvx/SKILL.md))
- [EditorConfig](./editorconfig.md): Give everyone the same indentation and line endings in any editor. ([skill](../skills/editorconfig/SKILL.md))
- [ESLint](./eslint.md): Find likely bugs and inconsistent code. ([skill](../skills/eslint/SKILL.md))
- [Git settings](./git-config.md): Set up Git once on each computer, so it works the same way everywhere. ([skill](../skills/git-config/SKILL.md))
- [Git attributes](./gitattributes.md): Store every text file with the same line endings, whatever system people use. ([skill](../skills/gitattributes/SKILL.md))
- [GitHub Actions](./github-action.md): Check every pull request automatically. ([skill](../skills/github-action/SKILL.md))
- [Workflow names](./github-actions-naming-conventions.md): Name a GitHub Actions workflow after what it does. ([skill](../skills/github-actions-naming-conventions/SKILL.md), [rule](../rules/github-actions-naming-conventions.md))
- [Ignored files](./gitignore.md): Keep dependencies, build output, secrets, and logs out of the repository. ([skill](../skills/gitignore/SKILL.md))
- [Lefthook](./lefthook.md): Run checks automatically when you commit. ([skill](../skills/lefthook/SKILL.md))
- [Playwright](./playwright.md): Test your application in a real browser, the way a person uses it. ([skill](../skills/playwright/SKILL.md))
- [pnpm](./pnpm.md): Install JavaScript packages, and manage projects that contain several packages. ([skill](../skills/pnpm/SKILL.md))
- [Prettier](./prettier.md): Format your files automatically. ([skill](../skills/prettier/SKILL.md))
- [Renovate](./renovate.md): Get a pull request when one of your dependencies has an update. ([skill](../skills/renovate/SKILL.md))
- [Turborepo](./turborepo.md): Run scripts across a monorepo in the right order, and skip work that is already done. ([skill](../skills/turborepo/SKILL.md))
- [TypeScript](./typescript.md): Use strict settings, and separate checking, building, and testing. ([skill](../skills/typescript/SKILL.md))
- [Vitest](./vitest.md): Run fast tests for your TypeScript code. ([skill](../skills/vitest/SKILL.md))
- [VS Code](./vscode.md): Share the same editor settings with everyone on the project. ([skill](../skills/vscode/SKILL.md))
