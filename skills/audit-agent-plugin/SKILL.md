---
name: audit-agent-plugin
description: Audit an agent plugin for Claude Code and Antigravity, and fix what fails - the portable plugin.json, .claude-plugin/plugin.json and marketplace.json, .antigravity-plugin/plugin.json, one name and version in all of them, valid skills and rules, validation, a local test, and the install commands in the README. Use when reviewing or releasing a plugin, after renaming a plugin or a skill, or when a manifest is missing.
license: MIT
compatibility: Requires Claude Code and the Antigravity CLI (agy) to validate the manifests.
metadata:
  author: famiglio
  category: workflow
---

# Audit Agent Plugin

Check that a repository packages its skills and rules as one plugin that every agent installs under the same name and version, and fix what fails.

## Prerequisites

- The repository has `skills/`, and optionally `rules/` (see the `create-agent-skill` and `create-agent-rule` skills).

## Procedure

1. **Check that every manifest exists,** and create the missing ones:

   | File                              | For                                                                                            |
   | --------------------------------- | ---------------------------------------------------------------------------------------------- |
   | `plugin.json`                     | The portable [Agent Plugins](https://agent-plugins.org/specification) manifest, with `$schema` |
   | `.claude-plugin/plugin.json`      | Claude Code. Adds `displayName` and `icon`                                                     |
   | `.claude-plugin/marketplace.json` | The Claude Code marketplace: its `name`, `owner`, and `plugins`, each with `name` and `source` |
   | `.antigravity-plugin/plugin.json` | Antigravity, with its `$schema`. Adds `displayName` and `logo`                                 |

2. **Check the names.** The plugin name is lowercase kebab-case, and says what the plugin is, such as `rede`. The marketplace has its own name, usually the organization, such as `famiglio`. People install `<plugin>@<marketplace>`, and run the skills as `/<plugin>:<skill>`.

3. **Compare the shared fields.** `name`, `version`, `description`, `author`, `homepage`, `repository`, `license`, and `keywords` are the same in every manifest:

   ```bash
   for f in plugin.json .claude-plugin/plugin.json .antigravity-plugin/plugin.json; do
     jq -c '{name, version, description, author, homepage, repository, license, keywords}' "$f"
   done
   ```

   The three lines are identical.

4. **Check the version.** `package.json`, if there is one, has the same `version`. The release tool writes all of them, such as commitizen with `version_files`, and CI checks that they match. A renamed plugin or skill is a breaking change (see the `version-release` skill).

5. **Validate the manifests, the skills, and the rules:**

   ```bash
   claude plugin validate .
   agy plugin validate .
   ```

   Check each skill and rule against the `create-agent-skill` and `create-agent-rule` skills.

6. **Try the plugin** in a new session, and run one of its skills:

   ```bash
   claude --plugin-dir .
   ```

7. **Check the install commands** in the README:

   ```text
   /plugin marketplace add <owner>/<repository>
   /plugin install <plugin>@<marketplace>
   ```

   For Antigravity: `agy plugin install https://github.com/<owner>/<repository>`.

8. **Report what you fixed,** and what is left for the user, such as a name change that breaks the commands of users.

## Verification

```bash
claude plugin validate .
agy plugin validate .
grep -h '"version"' plugin.json .claude-plugin/plugin.json .antigravity-plugin/plugin.json
```

Both validations pass, and every manifest has the same version.
