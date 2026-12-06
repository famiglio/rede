# Naming

The names that `pnpm lint:standards` checks, and the ones it does not.

| What                 | Form                                                                                              | Example                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Skill and its folder | A task: an imperative verb and its object. A guide: a gerund and a plural object. Kebab-case      | `configure-eslint`, `writing-commit-messages`              |
| Skill title          | The skill name in title case                                                                      | `# Configure ESLint`                                       |
| Standard             | The skill name, in `standards/`                                                                   | `standards/configure-eslint.md`                            |
| Standard title       | The topic, in sentence case                                                                       | `# ESLint`                                                 |
| Prompt               | A task, in its topic folder: a verb and its object, kebab-case, not a skill name. A topic: a noun | `prompts/setup/start-node-project.md`                      |
| Rule                 | A noun for the topic it constrains                                                                | `rules/commit-messages.md`                                 |
| Copilot instructions | The rule name                                                                                     | `.github/instructions/jsdoc.instructions.md`               |
| Reference            | The task, kebab-case                                                                              | `skills/review-with-coderabbit/references/local-review.md` |
| Template             | `<name>.template.<ext>`, in a skill's assets                                                      | `skills/create-standard/assets/standard.template.md`       |
| Plugin               | `rede`, in the `famiglio` marketplace                                                             | `/rede:commit-change`                                      |

Task skill names start with a verb in the imperative, so that they read as the command that calls them, guides start with a gerund, name their object in the singular unless it is a set or a name, and never contain `anthropic` or `claude`. Rule names follow the Claude Code and Antigravity docs, which name rules after their topic. The `create-agent-skill`, `create-agent-rule`, and `create-standard` skills explain each form.

The reasons are in the [decisions](./adr/README.md).
