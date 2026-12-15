# Documentation

How to work on rede. For what rede is, read the [main README](../README.md).

## Start here

1. [Set up a development environment](development-environment.md): install the tools, clone the repository and run the checks.
2. [Work on an issue](work-on-issue.md): choose an issue, claim it, and deliver it in a pull request.

[Contribute to rede](../CONTRIBUTING.md) is the short version of both.

## Understand the project

- [Architecture](architecture.md): what the repository holds, how the parts fit together, and which checks run.

## Conventions

Read the one that covers the files you change. The pages in this folder link to the standard that has the rules, and add what is specific to this repository. Names of files follow the [file names standard](../standards/filenames-conventions.md).

| Files                           | Document                                                            |
| ------------------------------- | ------------------------------------------------------------------- |
| JavaScript and TypeScript       | [JavaScript conventions](../standards/javascript-conventions.md)    |
| The `scripts` of `package.json` | [package.json conventions](../standards/packagejson-conventions.md) |
| `scripts/`                      | [Scripts conventions](../standards/scripts-conventions.md)          |
| `.github/workflows/`            | [Workflows conventions](workflows-conventions.md)                   |
| `standards/`                    | [Standards](../standards/README.md)                                 |
| `skills/` (planned)             | [Skills conventions](skills-conventions.md)                         |

## Security

- [Report a security vulnerability](report-security-vulnerability.md): how to tell the maintainers in private.

## Add a page

Name the file in lowercase with `-` between words, and link it from this page. If it sets rules for some files, add it to `code_guidelines` in [`.coderabbit.yaml`](../.coderabbit.yaml) too, so that the reviews check them.
