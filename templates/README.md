# Templates

Copy these files to add a topic. Each topic has a standard for people, and a skill for agents. Add a rule only when agents must follow it in every matching session.

| Template                         | Copy it to                           |
| -------------------------------- | ------------------------------------ |
| [`GUIDE.md`](./GUIDE.md)         | `standards/<name>.md`                |
| [`SKILL.md`](./SKILL.md)         | `skills/<name>/SKILL.md`             |
| [`RULE.md`](./RULE.md)           | `rules/<topic>.md`                   |
| [`REFERENCE.md`](./REFERENCE.md) | `skills/<name>/references/<task>.md` |

- Use the same kebab-case `<name>` for the standard and the skill. Start it with a gerund that says what the skill does, such as `configuring-eslint`, `writing-adrs`, or `securing-github-actions`.
- Name a rule after its topic, with a noun, such as `commit-messages`, and end it with its skill: "Use the `writing-commit-messages` skill for the commands."
- Keep `SKILL.md` short: what the agent achieves, the prerequisites, and the choice of path. When a skill has several independent tasks, or a long procedure, move each task to `references/<task>.md`, and link it from `SKILL.md`. Agents read a reference only when they need it.
- Take the standard's labels from [`labels.txt`](../.config/standards/labels.txt). Add a label there first if none fits.
- Quote a frontmatter value that contains `: `, or the plugin validation fails.
- A skill names other skills by their name, such as "the `encrypting-env-files` skill", because Claude Code does not load the rules.
