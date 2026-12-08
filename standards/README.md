# Famiglio standards

These are the conventions of every Famiglio project, written once for people
and for AI agents. Each standard says what to do, why, and how to adopt it,
with numbered requirements, such as `CM-6`, that reviews, skills and
`AGENTS.md` cite instead of copying them
([ADR 0006](../docs/adr/0006-standards-first-model.md)).

## Principles

1. **Every change starts from an issue and reaches `main` only through a
   pull request.** People merge; checks guard the branch.
   [Issue workflow](./issue-workflow.md),
   [pull requests](./pull-requests.md),
   [branch protection](./branch-protection.md).
2. **One commit, one change, one message that anyone can read.**
   [Git commits](./git-commits.md), [commit messages](./commit-messages.md).
3. **The same checks run on the computer, in the hooks and in CI.**
   [Quality checks](./quality-checks.md),
   [continuous integration](./continuous-integration.md).
4. **Every project looks the same, so anyone can move between them.**
   [Repository baseline](./repository-baseline.md), [naming](./naming.md),
   and the project types below.
5. **Tests check what callers depend on.** [Testing](./testing.md).
6. **No secret in Git, in logs, in images or in the browser.**
   [Secrets](./secrets.md), [logging](./logging.md),
   [containers](./containers.md).
7. **Few dependencies, locked, and updated with a delay.**
   [Dependencies](./dependencies.md), [releases](./releases.md).
8. **Configuration lives outside the code; the same build runs everywhere.**
   [Runtime configuration](./runtime-configuration.md).
9. **Data is checked where it enters, and errors keep their cause.**
   [Input validation](./input-validation.md),
   [error handling](./error-handling.md).
10. **Accessible by default.** [Accessibility](./accessibility.md).
11. **Decisions that are hard to reverse are written down.**
    [Documentation](./documentation.md).
12. **People decide and merge; agents do the work.**
    [AI agents](./ai-agents.md).

## Index

### Workflow

| Standard                                    | Prefix | Summary                                                                             |
| ------------------------------------------- | ------ | ----------------------------------------------------------------------------------- |
| [Issue workflow](./issue-workflow.md)       | IW     | Every request becomes a plan of issues, delivered on one branch, closed by a merge. |
| [Git commits](./git-commits.md)             | GC     | One logical change per commit, staged on purpose, never rewritten once shared.      |
| [Commit messages](./commit-messages.md)     | CM     | Conventional Commits, checked by Commitlint and written with czg.                   |
| [Pull requests](./pull-requests.md)         | PR     | Small, self-reviewed pull requests, with labeled review comments.                   |
| [Branch protection](./branch-protection.md) | BP     | One ruleset protects the default branch: pull requests with passing checks.         |
| [Releases](./releases.md)                   | RL     | SemVer versions, a changelog, and publishing only from CI with provenance.          |
| [Documentation](./documentation.md)         | DOC    | Conventions live once, in standards; hard-to-reverse decisions live in ADRs.        |
| [AI agents](./ai-agents.md)                 | AG     | One short `AGENTS.md`; people decide and merge while agents do the work.            |

### Repository

| Standard                                              | Prefix | Summary                                                              |
| ----------------------------------------------------- | ------ | -------------------------------------------------------------------- |
| [Repository baseline](./repository-baseline.md)       | RB     | The same baseline files, pinned runtimes and a tidy root.            |
| [Naming](./naming.md)                                 | NM     | Files, folders, scripts and workflows named in one predictable way.  |
| [Quality checks](./quality-checks.md)                 | QC     | The same fixers and checks on the computer, in hooks and in CI.      |
| [Continuous integration](./continuous-integration.md) | CI     | Fast, repeatable workflows with no more power than they need.        |
| [Dependencies](./dependencies.md)                     | DP     | Few dependencies, a lock file, and small, reviewed, delayed updates. |

### Code

| Standard                                  | Prefix | Summary                                                                        |
| ----------------------------------------- | ------ | ------------------------------------------------------------------------------ |
| [JavaScript](./javascript.md)             | JS     | ES modules with full import paths, a file header, and JSDoc on public exports. |
| [TypeScript](./typescript.md)             | TS     | Strict, erasable TypeScript with explicit types on public exports.             |
| [Testing](./testing.md)                   | TT     | Tests check behavior and pass alone and in any order.                          |
| [Error handling](./error-handling.md)     | EH     | Errors keep their cause, and APIs return them in one safe format.              |
| [Input validation](./input-validation.md) | IV     | Untrusted data is checked once, where it enters, with strict schemas.          |
| [Logging](./logging.md)                   | LG     | One JSON object per line, static messages, no secrets.                         |
| [Accessibility](./accessibility.md)       | AX     | WCAG 2.2 AA: keyboard, screen reader and high zoom.                            |

### Security and operations

| Standard                                            | Prefix | Summary                                                                       |
| --------------------------------------------------- | ------ | ----------------------------------------------------------------------------- |
| [Secrets](./secrets.md)                             | SC     | Secrets stay out of Git, logs and bundles, and a leaked one is revoked first. |
| [Runtime configuration](./runtime-configuration.md) | RC     | One module reads, validates and freezes the environment at startup.           |
| [Containers](./containers.md)                       | CT     | Staged builds from a pinned base, a normal user, and no secrets.              |

### Project types

| Standard                                | Prefix | Summary                                                                                     |
| --------------------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| [Node.js projects](./node-projects.md)  | NP     | Pinned Node.js and pnpm, spellbook configurations, strict TypeScript, the same scripts.     |
| [Monorepos](./monorepos.md)             | MR     | A pnpm workspace of apps and packages, with clear boundaries and Turborepo.                 |
| [Python projects](./python-projects.md) | PY     | uv, Ruff, mypy and pytest from the first commit.                                            |
| [Go projects](./golang-projects.md)     | GO     | A module with a pinned toolchain, gofmt, golangci-lint, the race detector and govulncheck.  |
| [Rust projects](./rust-projects.md)     | RS     | A pinned toolchain, `Cargo.lock`, rustfmt and Clippy, no `unwrap` or `unsafe` in libraries. |

## Adopt the standards

A person chooses the standards that a project adopts (AG-9). The project
copies them unchanged to `docs/standards/` (AG-7), and its `AGENTS.md` lists
their `must` requirements (AG-3). Every standard here is a draft until it is
marked `adopted`.

To change a standard, open an issue with the **Standard change** form. Write
a new one with the `write-standards` skill.
