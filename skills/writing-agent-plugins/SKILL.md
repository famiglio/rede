---
name: writing-agent-plugins
description: Package skills and rules as an agent plugin for Claude Code and Antigravity - the portable plugin.json, .claude-plugin/plugin.json and marketplace.json, .antigravity-plugin/plugin.json, one name and version in all of them, validation, and local tests. Use when creating or changing a plugin manifest or marketplace, renaming a plugin, or releasing a new plugin version.
license: MIT
compatibility: Requires Claude Code and the Antigravity CLI (agy) to validate the manifests.
metadata:
  author: famiglio
  category: workflow
---

# Writing Agent Plugins

Package the skills and rules of a repository so that each agent installs them with one command, under one name and version.

## Prerequisites

- The repository has `skills/`, and optionally `rules/` (see the `writing-agent-skills` and `writing-agent-rules` skills).

## Procedure

1. **Choose the names.** The plugin name is lowercase kebab-case, and says what the plugin is, such as `rede`. The marketplace has its own name, usually the organization, such as `famiglio`. People install `<plugin>@<marketplace>`, and run the skills as `/<plugin>:<skill>`.

2. **Write one manifest per agent,** with the same `name`, `version`, `description`, `author`, `homepage`, `repository`, `license`, and `keywords`:

   | File                              | For                                                                                            |
   | --------------------------------- | ---------------------------------------------------------------------------------------------- |
   | `plugin.json`                     | The portable [Agent Plugins](https://agent-plugins.org/specification) manifest, with `$schema` |
   | `.claude-plugin/plugin.json`      | Claude Code. Adds `displayName` and `icon`                                                     |
   | `.claude-plugin/marketplace.json` | The Claude Code marketplace: its `name`, `owner`, and `plugins`, each with `name` and `source` |
   | `.antigravity-plugin/plugin.json` | Antigravity, with its `$schema`. Adds `displayName` and `logo`                                 |

3. **Keep one version.** Change `version` in every manifest, and in `package.json` if there is one, in the same commit. Changesets updates only `package.json`: after `changeset version`, copy its version into the manifests with a script, and check in CI that they match. Follow SemVer (see the `versioning-releases` skill): renaming the plugin or a skill is a breaking change.

4. **Validate the manifests:**

   ```bash
   claude plugin validate .
   agy plugin validate .
   ```

5. **Try the plugin before you publish it:**

   ```bash
   claude --plugin-dir .
   ```

6. **Document the install commands** in the README:

   ```text
   /plugin marketplace add <owner>/<repository>
   /plugin install <plugin>@<marketplace>
   ```

   For Antigravity: `agy plugin install https://github.com/<owner>/<repository>`.

## Verification

```bash
claude plugin validate .
agy plugin validate .
grep -h '"version"' plugin.json .claude-plugin/plugin.json .antigravity-plugin/plugin.json
```

Both validations pass, and every manifest has the same version.
