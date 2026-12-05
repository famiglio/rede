# Naming

The names that `pnpm lint:standards` checks, and the ones it does not.

| What                 | Form                                         | Example                                                       |
| -------------------- | -------------------------------------------- | ------------------------------------------------------------- |
| Skill and its folder | A gerund and what it acts on, kebab-case     | `configuring-eslint`                                          |
| Skill title          | The skill name in title case                 | `# Configuring ESLint`                                        |
| Standard             | The skill name, in `standards/`              | `standards/configuring-eslint.md`                             |
| Standard title       | The topic, in sentence case                  | `# ESLint`                                                    |
| Rule                 | A noun for the topic it constrains           | `rules/commit-messages.md`                                    |
| Copilot instructions | The rule name                                | `.github/instructions/jsdoc.instructions.md`                  |
| Reference            | The task, kebab-case                         | `skills/reviewing-with-coderabbit/references/local-review.md` |
| Template             | `<name>.template.<ext>`, in a skill's assets | `skills/writing-standards/assets/standard.template.md`        |
| Plugin               | `rede`, in the `famiglio` marketplace        | `/rede:committing-changes`                                    |

Skill names follow [Anthropic's recommendation](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#naming-conventions), and never contain `anthropic` or `claude`. Rule names follow the Claude Code and Antigravity docs, which name rules after their topic. The `writing-agent-skills`, `writing-agent-rules`, and `writing-standards` skills explain each form.

The reasons are in the [decisions](./adr/README.md).
