---
name: audit-documentation
description: Audit and refresh project documentation — root and workspace README files, LICENSE copyright metadata, CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md, and docs/ outside docs/standards/ and docs/adr/ — checking commands, pinned versions, links, community guidance and GitHub apps against the repository, then updating only what the user approves. Use when the user asks to audit, review, refresh or update project documentation, README files, community files or LICENSE copyright years, before a release, or after changing scripts, manifests, workflows or repository layout.
license: MIT
compatibility: Requires Git. Checking relative links with the inline script needs Node.js.
metadata:
  author: famiglio
  standard: documentation
---

# Audit Documentation

Audit project documentation against the repository's manifests, workflows and code, and update only what the user approves, leaving copied standards, accepted ADRs and generated changelogs untouched.

<!-- famiglio:requirements:start documentation -->
<!-- Copied from the documentation standard by `pnpm sync:skills`. Do not edit. -->

- **DOC-1** (must) A convention for people lives in one standard in `standards/`, named after its topic with nouns. Other documents and skills link to it instead of copying it.
- **DOC-2** (must) A standard follows the template: frontmatter, then Decision, Why, Requirements and Adopt it, and Examples, Exceptions and Related when they are needed.
- **DOC-3** (must) Each requirement has an ID made of the standard's prefix and a number, and one level: `must`, `must not`, `should`, `should not` or `may`.
- **DOC-4** (must not) Renumber or reuse a requirement ID. A removed requirement leaves a gap.
- **DOC-5** (must) A skill names its source standard in `metadata.standard` and cites requirement IDs instead of restating the rules.
- **DOC-6** (must) A decision that is hard to reverse is recorded in an ADR in `docs/adr/`, named `NNNN-short-title.md` and numbered in order.
- **DOC-7** (must) An ADR has a status, a date, a link to its issue, and the sections Context, Decision, Consequences and Alternatives considered.
- **DOC-8** (must not) Rewrite the decision of an accepted ADR. A new ADR supersedes it, and both link to each other.
- **DOC-9** (should) Write for people, in plain English: short sentences, the active voice, and one idea per paragraph.
- **DOC-10** (must) Relative links between documents resolve.
- **DOC-17** (must) Keep project documentation — root and workspace `README.md` files, community files (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`), `LICENSE` copyright metadata, and `docs/` outside `docs/standards/` and `docs/adr/` — accurate and in sync with the manifests, workflows and code.
- **DOC-18** (must not) Edit copied standards in `docs/standards/` (AG-8), accepted ADRs in `docs/adr/` (DOC-8), or generated changelogs in `CHANGELOG.md` (RL-5) during a documentation audit.
- **DOC-11** (must) A skill holds the steps of one task. A convention with no steps to run lives only in its standard, and has no skill.
- **DOC-12** (must) A skill is named with an imperative verb and its object, in kebab-case, in at most 64 characters, and its folder has the same name.
- **DOC-13** (must) A skill's `description` says what the skill does, then "Use when" and the requests, files, commands or errors that should load it, in at most 1024 characters.
- **DOC-14** (must) `SKILL.md` has a `#` title, one short paragraph on what the skill is for, and a `## Steps` numbered list. Each step starts with a bold action and gives the exact commands.
- **DOC-15** (should) `SKILL.md` stays under 500 lines. Details go in `references/`, one topic per file, each linked from the `## References` table of `SKILL.md`.
- **DOC-16** (must) Files to copy go in `assets/` and scripts to run go in `scripts/`. No file in a skill other than its own `SKILL.md` is named `SKILL.md`.

<!-- famiglio:requirements:end -->

## Steps

1. **List the in-scope documents** (`DOC-17`, `DOC-18`):

   ```sh
   git ls-files -co --exclude-standard -- 'README.md' '**/README.md' 'LICENSE' 'CONTRIBUTING.md' 'CODE_OF_CONDUCT.md' 'SECURITY.md' 'docs/**' ':!docs/standards/**' ':!docs/adr/**'
   ```

   Keep these exclusions untouched: copied standards in `docs/standards/` (AG-8), accepted ADRs in `docs/adr/` (DOC-8), generated changelogs in `CHANGELOG.md` (RL-5), vendored skills (`.agents/skills/`, `.claude/skills/`, `.openhands/skills/`), and generated marker blocks such as `famiglio:always` or `famiglio:requirements` (`DOC-18`).

2. **Collect the sources of truth** from the repository (`RB-1`, `AG-2`):

   ```sh
   git status --short
   ls -la .github/workflows/ 2> /dev/null || true
   git log -1 --format='%ad' --date=format:%Y
   ```

   Read the project manifests and pinned runtime files that exist (`package.json`, `pnpm-workspace.yaml`, `.nvmrc`, `pyproject.toml`, `.python-version`, `go.mod`, `rust-toolchain.toml`, `Cargo.toml`) and CI workflows under `.github/workflows/`.

3. **Audit every `README.md` file** (root and workspace packages) (`RB-1`, `RB-13`, `DOC-17`):
   - Confirm purpose, prerequisites, setup from a fresh clone, and check commands match the manifests and workflows (RB-1).
   - Confirm pinned tool and runtime versions (such as Node.js, pnpm, Python or Go), paths, and script names match the repository.
   - Confirm documented GitHub apps match the adopted standards (`RB-13`).

4. **Audit `LICENSE` copyright metadata** (`RB-2`, `DOC-17`):
   - Check that the copyright holder matches `package.json` or the repository owner.
   - Check that the copyright year or year range (`YYYY` or `YYYY–YYYY`) covers the year of the latest substantive commit; skip bumping the year when no substantive change happened in the current year.

5. **Audit the community files** (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`) (`RB-3`, `DOC-17`):
   - Check that setup, branching, commit, and check instructions in `CONTRIBUTING.md` match the repository's current workflows and scripts.
   - Check that reporting channels and URLs in `CODE_OF_CONDUCT.md` and `SECURITY.md` point to real, working endpoints; never invent contact addresses.

6. **Audit `docs/` guides** outside `docs/standards/` and `docs/adr/` (`DOC-1`, `DOC-9`, `DOC-17`, `DOC-18`, `RB-13`, `AG-2`):
   - Check that file paths, scripts, workflows, and GitHub app lists match the current repository.
   - Check that guides link to standards instead of duplicating rules (`DOC-1`) and use plain English (`DOC-9`).
   - When `AGENTS.md` is present, check its hand-written commands outside the `famiglio:always` markers against the manifests (`AG-2`).

7. **Check relative Markdown links** across the in-scope files (`DOC-10`):

   ```sh
   node --input-type=module -e '
   import { execFileSync } from "node:child_process";
   import { existsSync, readFileSync } from "node:fs";
   import path from "node:path";
   const files = [...new Set(execFileSync("git", ["ls-files", "-co", "--exclude-standard", "--", "README.md", "**/README.md", "CONTRIBUTING.md", "CODE_OF_CONDUCT.md", "SECURITY.md", "docs/*.md", "docs/**/*.md", ":!docs/standards/**", ":!docs/adr/**"], { encoding: "utf8" }).trim().split("\n").filter(Boolean))];
   let broken = 0;
   for (const file of files) {
     let fence;
     const lines = readFileSync(file, "utf8").split("\n");
     lines.forEach((line, idx) => {
       const m = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
       if (m) { fence = !fence ? m : m.startsWith(fence) ? undefined : fence; return; }
       if (fence) return;
       const text = line.replace(/`[^`]*`/g, "");
       const targets = [
         ...[...text.matchAll(/\]\(\s*(?:<([^>\s]+)>|([^)\s]+))(?:\s+[^)]*)?\)/g)].map(([, a, b]) => a ?? b),
         ...(/^\s*\[[^\]]+\]:\s*(?:<([^>\s]+)>|(\S+))/.exec(text)?.slice(1, 3).filter(Boolean) ?? []),
       ];
       for (const target of targets) {
         if (/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(target)) continue;
         const clean = target.split("#", 1)[0];
         if (clean && !existsSync(path.join(path.dirname(file), clean))) {
           console.log(`${file}:${idx + 1} Broken link: ${clean}`);
           broken += 1;
         }
       }
     });
   }
   if (broken) process.exit(1);
   console.log(`Checked ${files.length} documentation file(s): no broken relative links.`);
   '
   ```

8. **Report all findings before editing** (`RB-12`, `DOC-18`):
   List each discrepancy with its file, section or line, requirement ID, and proposed fix. Apply edits only to the files and items the user approves, and never touch `docs/standards/`, accepted `docs/adr/`, or `CHANGELOG.md` (`DOC-18`).

9. **Check** the approved updates (`QC-8`):

   ```sh
   pnpm lint+fmt:check
   ```

   Replace `pnpm lint+fmt:check` with the project's documented check command when not using Node.js. When a commit is requested, commit approved documentation changes with the `commit-change` skill in Node.js projects, or follow the project's documented commit workflow otherwise.
