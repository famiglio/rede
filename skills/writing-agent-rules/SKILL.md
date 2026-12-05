---
name: writing-agent-rules
description: Write and review agent rules - short, checkable policies named after their topic, with the trigger that says when they apply, the skill that holds their commands, and the GitHub Copilot instructions that apply them. Use when creating, renaming, or reviewing a file in rules/, .github/copilot-instructions.md, or .github/instructions/.
license: MIT
metadata:
  author: famiglio
  category: workflow
---

# Writing Agent Rules

Write a rule that every agent applies in the right sessions, and that points to the skill with the commands.

## Prerequisites

- Read the repository's own rules for rules, such as `CONTRIBUTING.md` or `docs/naming.md`, and follow them where they differ from this skill.

## Procedure

1. **Check that it is a rule.** A rule is a limit or an invariant that applies while the agent works, such as "never commit a secret". Steps and commands belong in a skill (see the `writing-agent-skills` skill). Write a rule only when agents must follow it in every matching session.

2. **Name it after the topic it constrains,** with a noun in lowercase kebab-case: `commit-messages`, `supply-chain`, `file-names`. Never use a gerund: that form is for skills.

3. **Copy [the rule template](assets/rule.template.md)** to `rules/<topic>.md`, and fill in the frontmatter:
   - `description`: the policy, in one sentence.
   - `trigger`: when it applies.

     | `trigger`        | Applies                                    |
     | ---------------- | ------------------------------------------ |
     | `always_on`      | In every session                           |
     | `glob`           | When a file matches `globs`                |
     | `model_decision` | When the agent decides that it is relevant |
     | `manual`         | Only when a person asks for it             |

   - `globs`, only with `trigger: glob`: one quoted, comma-separated string, such as `'**/*.ts, **/*.tsx'`. Antigravity skips rules that use a YAML list.

   Write `trigger` values in snake case: Antigravity ignores `alwaysOn` and `modelDecision`.

4. **Write short, checkable rules** under `## Rules`, as a numbered list. Each one says what to do or never do, without the commands.

5. **End with the skill that holds the commands:** "Use the `writing-commit-messages` skill for the commands." Claude Code does not load `rules/`, so the skill must carry the same policy.

6. **Apply it in GitHub Copilot.** Without `globs`, add a line to `.github/copilot-instructions.md`, under the section for its trigger. With `globs`, add `.github/instructions/<topic>.instructions.md`, with `applyTo` set to the globs without spaces:

   ```markdown
   - [`<topic>`](../rules/<topic>.md): <The description of the rule.>
   ```

   ```markdown
   ---
   applyTo: '**/*.ts,**/*.tsx'
   ---

   Follow the [<topic> rule](../../rules/<topic>.md) in matching files. Read and apply the whole rule.
   ```

7. **List the rules that always apply in `AGENTS.md`,** for agents that read only that file (see the `writing-agents-md` skill).

## Verification

In rede:

```bash
pnpm lint:standards
pnpm validate:plugin
```

`lint:standards` fails when the frontmatter does not match the template, when the rule names no existing skill, or when its Copilot entry is missing.
