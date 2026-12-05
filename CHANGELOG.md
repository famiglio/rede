# Changelog

All notable changes to rede, newest first. Each release follows [Semantic Versioning](https://semver.org/), and [docs/releasing.md](docs/releasing.md) explains how it is made.

## rede--v0.2.0 (2026-12-05)

The first release of rede, the plugin of skills, rules, and standards for AI agents. Install it in Claude Code with `/plugin install rede@famiglio`, or in Antigravity with `agy plugin install https://github.com/famiglio/rede`.

### Feat

- 64 skills, named with a gerund such as `writing-commit-messages`, and run as `/rede:<skill>`. They cover the Git and pull request workflow, commit messages and releases, the famiglio tool configurations (ESLint, Prettier, CSpell, Commitlint, czg, Lefthook, EditorConfig, TypeScript, VS Code), Node.js and Python projects with pnpm and uv, monorepos, tests with Vitest, Playwright, and pytest, security, logging, accessibility, and writing agent skills, rules, plugins, and docs.
- 23 rules, named after their topic such as `commit-messages`, that agents apply to matching files, with the same rules for GitHub Copilot in `.github/instructions/`.
- A standard for every skill in `standards/`, with the correct and the bad way, examples, and troubleshooting, listed in `standards/README.md`.
- Every skill is checked against the Agent Skills specification with skills-ref, and kept under 500 lines and about 5000 tokens.
