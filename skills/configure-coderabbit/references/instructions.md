# Path-Scoped Instructions and Tool Toggles

Read this when setting up `.coderabbit/instructions/*.md` or adapting `reviews.tools` in `.coderabbit.yaml` to the repository's language and layout.

## Instruction File Format

CodeRabbit v3 stores path-scoped review rules in `.coderabbit/instructions/*.md` instead of YAML `path_instructions` (PR-14). Each file starts with YAML frontmatter:

```markdown
---
id: source-code
name: Source code
paths:
  - 'src/**'
exclude:
  - '**/*.test.*'
---

Check code against `docs/standards/typescript.md` and `docs/standards/testing.md`.
```

- Keep `id` unique in kebab-case and `name` concise.
- Use `paths` globs for the directories the rules apply to, and `exclude` when generated files or tests need separate rules.

## Starter Templates and Custom Rules

Copy only the templates in `assets/instructions/` that match the repository:

| Template                                                          | Copy when the repository has                                     |
| ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| [decision-records.md](../assets/instructions/decision-records.md) | `docs/adr/` for architecture decision records                    |
| [docs.md](../assets/instructions/docs.md)                         | `README.md` or `docs/` outside `docs/standards/`                 |
| [tooling.md](../assets/instructions/tooling.md)                   | package manifests, `.config/`, `.github/`, or `.coderabbit.yaml` |

- Keep `docs/standards/**` excluded in `docs.md` so CodeRabbit does not suggest editing unchanged standard copies (AG-8).
- Never copy `rede`'s own `standards.md`, `skills.md`, or `scripts.md` instruction files into a consumer repository unless the project authors standards or agent skills itself.
- Add project-specific instruction files for application and library paths (such as `src/**`, `packages/**`, or `apps/**`) that cite the repository's adopted standards by ID (DOC-5).

## Tool Toggles in `.coderabbit.yaml`

Adjust `reviews.tools` to match the repository's linters and formatters so CodeRabbit does not duplicate or contradict CI:

| Stack                                    | Tools to configure in `reviews.tools`                                                                |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Node.js / TypeScript (ESLint + Prettier) | Keep `markdownlint: { enabled: false }` and `biome: { enabled: false }`                              |
| Node.js / TypeScript (Biome)             | Set `biome: { enabled: true }` and `markdownlint: { enabled: false }` when Prettier formats Markdown |
| Python                                   | Set `ruff: { enabled: true }` when the repository uses Ruff                                          |
| Go                                       | Set `golangci-lint: { enabled: true }` when `.golangci.yml` is present                               |
| Rust                                     | Set `clippy: { enabled: true }` when the repository checks with Clippy                               |
