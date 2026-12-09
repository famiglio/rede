# Documentation

How rede works, and why it works that way, for the people who change it. The [README](../README.md) says how to install and use the plugin.

## Architecture

- [Architecture](architecture.md): the three parts of rede, its folders, how a standard becomes skills, the checks that keep them in step, the plugin, and how a project adopts the standards.
- [Development tools](development-tools.md): the tools to install on your machine, and the scripts that run them.
- [GitHub apps](github-apps.md): the apps that run on every pull request, and how a person installs them.
- [Releasing](releasing.md): how the version and the changelog change, and how a person tags a release.

## Standards

- [Standards](../standards/README.md): the principles, and the standards that every Famiglio project follows, rede included.

## Decision records

The decisions that are hard to reverse (DOC-6). An accepted decision is never rewritten: a new ADR supersedes it (DOC-8).

| ADR                                             | Decision                                                   | Status   |
| ----------------------------------------------- | ---------------------------------------------------------- | -------- |
| [0001](adr/0001-adopt-gitattributes.md)         | Adopt a repository `.gitattributes` file                   | Proposed |
| [0002](adr/0002-adopt-editorconfig.md)          | Adopt a repository `.editorconfig` file                    | Proposed |
| [0003](adr/0003-adopt-spellbook-skills.md)      | Adopt the famiglio/spellbook agent skills                  | Proposed |
| [0004](adr/0004-use-pnpm.md)                    | Use pnpm as the JavaScript package manager                 | Proposed |
| [0005](adr/0005-pin-node-with-nvmrc.md)         | Select the Node.js version with `.nvmrc`                   | Proposed |
| [0006](adr/0006-standards-first-model.md)       | Standards are the source, skills are derived from them     | Accepted |
| [0007](adr/0007-requirement-block-in-skills.md) | Skills hold an exact copy of their standard's requirements | Accepted |

Write a new ADR with the `write-adr` skill, and add it to this table.
