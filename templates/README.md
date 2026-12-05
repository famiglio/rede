# Templates

Copy these files to add a topic. Each topic has a guide for people, and a skill for agents. Add a rule only when agents must follow it in every matching session.

| Template                 | Copy it to               |
| ------------------------ | ------------------------ |
| [`GUIDE.md`](./GUIDE.md) | `docs/<name>.md`         |
| [`SKILL.md`](./SKILL.md) | `skills/<name>/SKILL.md` |
| [`RULE.md`](./RULE.md)   | `rules/<name>.md`        |

- Use the same kebab-case `<name>` for the three files.
- Take the guide's labels from [`labels.txt`](./labels.txt). Add a label there first if none fits.
- Quote a frontmatter value that contains `: `, or the plugin validation fails.
- A skill names other skills by their name, such as "the `dotenvx` skill", because Claude Code does not load the rules.
