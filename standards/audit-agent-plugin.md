---
id: audit-agent-plugin
description: 'Check that a plugin gives every agent the same skills and rules, under one name and version.'
labels: [agents, release]
---

# Agent plugins

> Check that a plugin gives every agent the same skills and rules, under one name and version.

---

## Purpose

A plugin lets people install all the skills and rules of a repository with one command, in Claude Code and in Antigravity, and update them together.

## Prerequisites

- A repository with skills, and optionally rules.

## Dependencies

- Claude Code, to validate and try the plugin
- The Antigravity CLI, `agy`, to validate it

---

## Name the plugin

### Correct way

Give the plugin a name that says what it is, such as `rede`, and the marketplace the name of the organization, such as `famiglio`. People install `rede@famiglio`, and run `/rede:<skill>`.

### Bad way

The same name for the plugin and the marketplace. A second plugin in the marketplace has no name pattern to follow.

## Keep the manifests in step

### Correct way

The same name, version, and description in `plugin.json`, `.claude-plugin/plugin.json`, and `.antigravity-plugin/plugin.json`, changed in one commit.

Let the release tool write the version in every manifest, such as commitizen with `version_files`, and check in CI that they match.

### Bad way

Updating the version of one agent only. People with different agents get different plugins under the same version.

---

## Examples

```json
{
  "name": "rede",
  "version": "0.1.0",
  "description": "Skills and rules for AI agents.",
  "displayName": "Famiglio's Rede",
  "icon": "./assets/icon.png"
}
```

---

## Verification

```bash
claude plugin validate .
agy plugin validate .
```

Both pass.

## Troubleshooting

| Problem                                     | Solution                                                               |
| ------------------------------------------- | ---------------------------------------------------------------------- |
| The validation fails on a skill             | Quote the frontmatter values that contain `: `.                        |
| Old skill names still appear after a rename | Uninstall the old plugin, install the new one, and reload the plugins. |

## Related

- [Agent skills](./create-agent-skill.md): Write skills that agents choose at the right moment and follow without guessing.
- [Versions and changelogs](./version-release.md): Choose version numbers and write changelogs that tell people if an update is safe.
