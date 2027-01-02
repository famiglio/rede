# Architecture

How rede is built: what it holds, how the parts fit together, and which checks keep it clean. Update this page in the same change as the structure it describes.

## Status

The repository holds its tooling, the [standards](standards/README.md) and the [skills](skills) that apply them. Claude Code, Antigravity and Agent Plugins (`plugin.json`) have a plugin manifest. Codex, GitHub Copilot CLI and Grok Build, in its Terminal UI and in its Agents Window, read `plugin.json`. Auggie reads `.claude-plugin/`. Pi needs no manifest, and finds `skills/` by itself. OpenCode loads `opencode/server.ts`, which registers the skills. Claude Code, Codex, GitHub Copilot CLI and Auggie install the plugin from the marketplace.

The plugin has two hooks, in the format of Claude Code. Antigravity reads only the hooks in the Agent Plugins format, which needs version 1.1.0 of its schema. `plugin.json` stays at 1.0.0, because Codex refuses 1.1.0.

The plugin has two subagents, in the format of Claude Code. Each one loads skills with the `Skill` tool rather than the `skills` field, because preloaded skills do not apply `allowed-tools`, and adds only what changes when nobody can answer: it reads, reports, and asks nothing.

The plugin has two color themes, in the format of Claude Code, which finds `themes/` without a field in the manifest. Plugin themes are still experimental there, so their format can change.

## Parts

Rede packages the Famiglio conventions as an agent plugin. Each part has one reader:

| Part      | For    | Holds                                                   |
| --------- | ------ | ------------------------------------------------------- |
| Standards | People | What Famiglio decided and why. The only source of rules |
| Skills    | Agents | The steps of one task, which apply a standard           |
| Manifests | Tools  | What an agent reads to load the plugin                  |
| Subagents | Agents | Which skills to run in a context of their own           |
| Hooks     | Agents | What must not depend on what the agent remembers        |
| Themes    | People | The colors of the logo, for the terminal                |

Rules flow one way, from a standard to the skills that apply it:

```mermaid
flowchart LR
  standards[Standards] --> skills[Skills]
  skills --> plugin[Agent plugin]
  manifests[Manifests] --> plugin
  plugin --> agents[Agents in other projects]
```

Skills do not copy the rules. Each one tells the agent which standards to read: first the ones in `docs/standards/` of the project, then the ones of the plugin. [`linked-standards`](standards/skills.md#linked-standards) has the exact order.

## Repository layout

| Path                                      | What it holds                                                                                                                                                                                                                                              |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CONTRIBUTING.md`                         | How to set up rede, its scripts and Git hooks, and how to send a change                                                                                                                                                                                    |
| `standards/`                              | The standards, and how to write one. `index.json` lists them for other tools, with the version of rede, the SHA-256 hash of each file, and the title, the group and the kinds of project that `README.md` gives. `pnpm sync:fix:standards-index` writes it |
| `skills/`                                 | The agent skills, one folder for each                                                                                                                                                                                                                      |
| `agents/`                                 | The subagents of the plugin, one file for each, and their tests. Claude Code loads every `.md` file here, so do not add a README                                                                                                                           |
| `hooks/`                                  | The hooks of the plugin: `hooks.json` says when each one runs, and each hook has a folder, without dependencies. Add each new folder to `files` in `package.json`                                                                                          |
| `themes/`                                 | The color themes of the plugin, one file for each, and the tests of their contrast                                                                                                                                                                         |
| `assets/`                                 | `rede-banner.png`, the wide banner that the README shows, and `rede-logo.jpeg`, the cat that `.claude-plugin/plugin.json` names as the icon                                                                                                                |
| `.antigravity-plugin/plugin.json`         | The manifest that makes this repository an Antigravity plugin, with the same fields                                                                                                                                                                        |
| `.claude-plugin/plugin.json`              | The manifest that makes this repository a Claude Code plugin. `pnpm sync:fix:version:plugin` writes the version of all three manifests                                                                                                                     |
| `.claude-plugin/marketplace.json`         | The `famiglio` marketplace, from which Claude Code and other agents install the plugin. It has no version: the manifest has it                                                                                                                             |
| `plugin.json`                             | The Agent Plugins manifest at the root of the repository, for clients that follow the Agent Plugins format                                                                                                                                                 |
| `opencode/`                               | The OpenCode plugin, which registers the skills, and its tests. `exports` in `package.json` points to `server.ts`. Add each new file to `files`                                                                                                            |
| `scripts/`                                | `validate-plugin/` and `sync-standards-index/`, which [rites](https://github.com/famiglio/rites) does not have, and their tests. `lib/` has its helpers. The other scripts of `package.json` run `rites`                                                   |
| `.github/workflows/`                      | The CI workflows                                                                                                                                                                                                                                           |
| `.github/ISSUE_TEMPLATE/`                 | The issue forms. The pull request template is next to this folder                                                                                                                                                                                          |
| `.github/rulesets/`                       | The rules that protect `main` and the `v*` tags. An administrator applies them to GitHub                                                                                                                                                                   |
| `.github/renovate.json5`                  | The Renovate settings, which propose the dependency updates every week                                                                                                                                                                                     |
| `.github/dependabot.yml`                  | The titles of the Dependabot security updates. Its version updates are off, because Renovate opens them                                                                                                                                                    |
| `.coderabbit.yaml`                        | The CodeRabbit settings, and the documents its reviews check against                                                                                                                                                                                       |
| `.changeset/`                             | The Changesets settings, and the changes that the next release will have                                                                                                                                                                                   |
| `.vscode/`                                | The shared editor settings and recommended extensions                                                                                                                                                                                                      |
| `package.json`                            | The scripts, the development dependencies and the pnpm version. Update the version with `pnpm sync:fix:version:pnpm`                                                                                                                                       |
| `pnpm-workspace.yaml`                     | The pnpm settings, such as the packages allowed to run builds                                                                                                                                                                                              |
| `.nvmrc`                                  | The Node.js version, for computers and CI. Update it with `pnpm sync:fix:version:node`                                                                                                                                                                     |
| `eslint.config.js`, `prettier.config.mjs` | The lint and format rules                                                                                                                                                                                                                                  |
| `tsconfig.json`                           | The type rules, for every TypeScript file, tests included                                                                                                                                                                                                  |
| `vitest.config.ts`                        | The test configuration                                                                                                                                                                                                                                     |
| `cz.config.mjs`                           | The questions of `pnpm commit`, with the scopes of `commitlint.config.mjs`                                                                                                                                                                                 |
| `commitlint.config.mjs`, `lefthook.yml`   | The commit message rules and the Git hooks                                                                                                                                                                                                                 |

## Checks

The same tools run at two points:

| When        | What runs                                                                                                                                                                                                  | Defined in                                        |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| On a commit | ESLint and Prettier fix the staged files; Commitlint checks the message                                                                                                                                    | `lefthook.yml`                                    |
| On GitHub   | `pnpm lint`, `pnpm lint:types`, then `pnpm fmt`, on the whole repository                                                                                                                                   | `.github/workflows/check-code-quality.yml`        |
| On GitHub   | `pnpm test:coverage`                                                                                                                                                                                       | `.github/workflows/test-coverage.yml`             |
| On GitHub   | Commitlint, on the title and the commits of a pull request                                                                                                                                                 | `.github/workflows/check-pr-title.yml`            |
| On GitHub   | actionlint and zizmor, on the workflows                                                                                                                                                                    | `.github/workflows/check-workflows.yml`           |
| On GitHub   | Socket Firewall, on every package of `pnpm-lock.yaml`, to find malicious ones                                                                                                                              | `.github/workflows/check-dependency-security.yml` |
| On GitHub   | `pnpm validate:config:coderabbit`, `pnpm validate:config:lefthook` and `pnpm validate:config:renovate`                                                                                                     | `.github/workflows/validate-configs.yml`          |
| On GitHub   | `pnpm validate:skills`, `pnpm validate:standards`, `pnpm sync:standards-index`, `pnpm sync:version:plugin`, then `pnpm validate:plugin:<agent>` for `claude`, `agy`, `codex`, `copilot`, `auggie` and `pi` | `.github/workflows/validate-plugin.yml`           |

Every Wednesday at 4:00, Italian time, `.github/workflows/release-packages.yml` opens the version pull request. After each push to `main`, it updates that pull request if it is open, or tags the version that was merged. The tag starts `.github/workflows/publish-npm.yml`, which publishes the package to npm after a person approves. [Contributing](CONTRIBUTING.md#release-a-new-version) has the steps.

- **ESLint** checks JavaScript, TypeScript, JSON, Markdown and shell files. It also reports Prettier differences as errors.
- **Prettier** formats those files, and the ones ESLint does not read, such as YAML and TOML.

The [ruleset of `main`](.github/rulesets/protect-default-branch.json) requires the jobs on GitHub by their names: **Code quality**, **Test coverage**, **PR title**, **Workflows**, **Configs** and **Plugin**. **Dependency security** is not required, because it depends on the service of Socket. When you change the name of a job, update the ruleset, on GitHub too. Renovate updates the pinned actions, and the version in their comments.

To run ESLint and Prettier on the whole repository, use `pnpm lint+fmt:check`, or `pnpm lint+fmt:fix` to fix what can be fixed.
