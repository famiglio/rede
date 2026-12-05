---
name: create-agent-skill
description: Write and review Agent Skills that agents find and follow - an imperative name for a task or a gerund for a guide, matching the folder, a description that says what and when, a short SKILL.md with numbered steps, references for long or separate tasks, and assets for files to copy. Use when creating, renaming, splitting, or reviewing a skill or its SKILL.md.
license: MIT
metadata:
  author: famiglio
  category: workflow
---

# Create Agent Skill

Write a skill that an agent chooses at the right moment, and follows without guessing.

## Prerequisites

- Read the repository's own rules for skills, such as `CONTRIBUTING.md` or `docs/naming.md`, and follow them where they differ from this skill.

## Procedure

1. **Check that it is a skill.** A skill holds the steps of a task, and agents load it only when the task needs it. A limit that applies in every session is a rule (see the `create-agent-rule` skill). An explanation for people is a standard (see the `create-standard` skill).

2. **Name it with a verb in the imperative and what it acts on,** in lowercase kebab-case, up to 64 characters: `configure-eslint`, `create-dockerfile`, `secure-github-actions`. Write the object in the singular when the skill works on one thing, such as `review-pull-request`, and in the plural only for a set or a name, such as `manage-secrets` or `secure-github-actions`. A guide, which explains a convention instead of running a task, starts with a gerund and a plural object: `writing-commit-messages`, `naming-files`. A task that creates a file starts with `create`. The folder has the same name. Never use `anthropic` or `claude`, and never use a vague name such as `helper` or `utils`.

3. **Copy [the skill template](assets/skill.template.md)** to `skills/<name>/SKILL.md`, and fill in the frontmatter:
   - `name`: the folder name.
   - `description`: what the skill does, then `Use when` and the tasks, files, or errors that need it, up to 1024 characters. Agents read only the name and the description to choose a skill, so name the tools and files.
   - `license`, optional `compatibility` with the required tools and versions (up to 500 characters), and `metadata`.

   Quote a value that contains `: `, or some validators fail.

4. **Write the title and the goal.** The `# ` title is the name in title case, with the usual spelling of product names: `# Configure ESLint`. One sentence under it says what the agent achieves.

5. **Write numbered steps.** Start each with a bold action, and give the exact commands. Add `## Prerequisites` before the steps and `## Verification` after them, with a command that proves the result.

6. **Name other skills by their name,** such as "the `manage-secrets` skill". Never link to a rule: some agents, such as Claude Code, do not load rules.

7. **Keep `SKILL.md` short:** under 500 lines and about 5000 tokens, the limits of the specification. Agents load all of it when they choose the skill. When the skill has several independent tasks, or a long procedure, follow [references](references/references.md).

8. **Put files to copy in `assets/`,** named `<name>.template.<ext>` or with their final name. Never name an asset `SKILL.md`: an agent would load it as a skill.

## Verification

In rede:

```bash
pnpm lint:standards
pnpm validate:skills
pnpm validate:plugin
```

Elsewhere, run [skills-ref](https://github.com/agentskills/agentskills/tree/main/skills-ref), the reference validator of the [Agent Skills specification](https://agentskills.io/specification), from its repository:

```bash
uvx --from 'git+https://github.com/agentskills/agentskills#subdirectory=skills-ref' skills-ref validate skills/<name>
```

The packages named `skills-ref` on npm and PyPI do not come from that repository.
