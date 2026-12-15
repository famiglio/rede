# Documentation

How to work on rede. For what rede is, read the [main README](../README.md).

## Start here

1. [Set up a development environment](development-environment.md): install the tools, clone the repository and run the checks.
2. [Work on an issue](../standards/work-on-issue.md): plan the work, claim an issue and finish it.
3. [Open a pull request](../standards/pull-requests.md): name the branch, describe the change and get a review.

[Contribute to rede](../CONTRIBUTING.md) is the short version of all three.

## Understand the project

- [Architecture](../ARCHITECTURE.md): what the repository holds, how the parts fit together, and which checks run.

## Conventions

The conventions are [standards](../standards/README.md). Read the one that covers the files you change. This table has only the ones for the files of rede. Names of files follow the [file names standard](../standards/filenames.md).

| Files                                         | Document                                               |
| --------------------------------------------- | ------------------------------------------------------ |
| JavaScript and TypeScript                     | [JavaScript](../standards/javascript.md)               |
| TypeScript, `tsconfig.json`                   | [TypeScript](../standards/typescript.md)               |
| Code and its tests                            | [Testing](../standards/testing.md)                     |
| Errors                                        | [Error handling](../standards/error-handling.md)       |
| Data from outside                             | [Input validation](../standards/input-validation.md)   |
| Logs of a service                             | [Logging](../standards/logging.md)                     |
| The `scripts` of `package.json`               | [package.json](../standards/packagejson.md)            |
| `.nvmrc`, other fields of `package.json`      | [Node.js](../standards/nodejs.md)                      |
| Dependencies, `pnpm-workspace.yaml`, Renovate | [Dependencies](../standards/dependencies.md)           |
| `scripts/`                                    | [Scripts](../standards/scripts.md)                     |
| `.github/workflows/`                          | [Workflows](../standards/workflows.md)                 |
| `lefthook.yml`, `eslint.config.js`            | [Quality checks](../standards/quality-checks.md)       |
| `.github/rulesets/`                           | [Branch protection](../standards/branch-protection.md) |
| Documentation                                 | [Documentation](../standards/documentation.md)         |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`         | [AI agents](../standards/ai-agents.md)                 |
| `README.md`, `.gitignore`, `.editorconfig`    | [Repository](../standards/repository.md)               |
| `SECURITY.md`                                 | [Vulnerabilities](../standards/vulnerabilities.md)     |
| Versions, changelog, publishing               | [Releases](../standards/releases.md)                   |
| `standards/`                                  | [Standards](../standards/README.md)                    |
| `skills/`                                     | [Skills](../standards/skills.md)                       |

## Security

- [Secrets](../standards/secrets.md): how to keep them safe, and what to do when one leaks.
- [Security policy](../SECURITY.md): how to report a vulnerability to the maintainers in private.
- [Vulnerabilities](../standards/vulnerabilities.md): what the maintainers do with a report.

## Add a page

Name the file in lowercase with `-` between words, and link it from this page. Do not write conventions here: they go in a [standard](../standards/README.md#write-a-standard).
