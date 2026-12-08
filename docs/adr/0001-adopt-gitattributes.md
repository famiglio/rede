# ADR 0001: Adopt a repository `.gitattributes` file

- **Status:** Proposed
- **Date:** 2026-12-08
- **Issue:** [#1](https://github.com/famiglio/rede-new/issues/1)

## Context

The repository will hold a JavaScript/TypeScript workspace managed with pnpm and Python code managed with uv. Contributors may work on Linux, macOS, Windows, or WSL.

Without a `.gitattributes` file, Git's behavior depends on each contributor's local configuration:

- **Line endings.** `core.autocrlf` differs between machines. A Windows checkout can commit CRLF endings, which produces whole-file diffs, breaks shell scripts (`/bin/bash^M: bad interpreter`), and makes formatters and linters disagree between machines.
- **Binary files.** Git detects binary content by heuristics. If it guesses wrong, end-of-line conversion can corrupt images, fonts, or PDFs, and diffs show unreadable bytes.
- **Generated files.** `pnpm-lock.yaml` and `uv.lock` are rewritten by tools, not by people. Their diffs are long and rarely reviewed line by line. They clutter pull requests, and GitHub Linguist counts them in the repository's language statistics.

A `.gitattributes` file is committed with the code, so the same rules apply to every clone, every CI runner, and every tool that uses Git.

## Decision

Add a `.gitattributes` file at the repository root with these rules.

### 1. Normalize text to LF

```gitattributes
* text=auto eol=lf
```

Git detects text files, stores them with LF in the repository, and checks them out with LF on every platform. This overrides `core.autocrlf`, so local settings no longer change what is committed.

### 2. Keep CRLF for Windows batch scripts

```gitattributes
*.bat text eol=crlf
*.cmd text eol=crlf
```

`cmd.exe` can misread batch files that have LF endings. These are the only files that keep CRLF in the working tree.

### 3. Mark binary formats explicitly

Images (`*.png`, `*.jpg`, `*.webp`, `*.avif`, …), fonts (`*.woff2`, `*.ttf`, …), PDFs, audio and video, and archives are marked `binary`. `binary` means `-text -diff`: Git never converts their line endings and never tries to show a text diff.

`*.svg` is XML, so it stays `text`. It is normalized and diffable like other source files.

### 4. Use language-aware diff drivers

```gitattributes
*.py   text diff=python
*.md   text diff=markdown
*.css  text diff=css
*.html text diff=html
*.sh   text eol=lf diff=bash
```

Git's built-in drivers show the enclosing function, selector, or heading in each diff hunk header. This makes `git diff` and `git log -p` easier to read. It does not change file content.

### 5. Hide diffs of generated lock files

```gitattributes
pnpm-lock.yaml -diff linguist-generated=true
uv.lock        -diff linguist-generated=true
```

The same rule covers lock files from other package managers, so a tool switch or a new sub-project does not need a new decision:

- JavaScript/TypeScript: `package-lock.json`, `npm-shrinkwrap.json`, `yarn.lock`, `bun.lock`, `deno.lock`
- Python: `poetry.lock`, `Pipfile.lock`, `pdm.lock`
- Other: `Cargo.lock`, `go.sum`, `composer.lock`, `Gemfile.lock`, `flake.lock`

`bun.lockb` is Bun's legacy binary lock file, so it is marked `binary linguist-generated=true` instead.

- `-diff` makes `git diff` print `Binary files differ` instead of the full content. The file is still stored and merged as text.
- `linguist-generated=true` collapses the file in GitHub pull request diffs and removes it from language statistics.

The full diff is still available with `git diff --text`.

## Consequences

### Positive

- The same line endings on every platform and in CI. No more whole-file diffs caused by EOL changes.
- Shell scripts run on Linux and in containers even when they were edited on Windows.
- Binary assets cannot be corrupted by EOL conversion.
- Pull requests are shorter and focus on code that people wrote.
- GitHub language statistics reflect real source code.

### Negative

- Lock file changes are hidden by default. Reviewers who need to check dependency changes must expand the file on GitHub or run `git diff --text`.
- New binary formats are not covered automatically. When we add a new format, we must add a rule for it.
- Contributors with an editor set to CRLF see the file rewritten to LF on checkout. Editors should follow `.editorconfig` (to be adopted separately) or be set to LF.

### Neutral

- This repository has no commits yet, so no existing files need renormalization. If files are added before this rule set is merged, run `git add --renormalize .` once and commit the result.

## Verification

Check which attributes apply to a path:

```sh
git check-attr -a -- path/to/file
```

Check that the working tree matches the rules (the command should produce no changes):

```sh
git add --renormalize .
git status
```

## Alternatives considered

- **Rely on `core.autocrlf` per contributor.** Rejected. The setting is local, is not versioned, and is often wrong or missing. It gives different results on different machines.
- **Only `* text=auto`, without `eol=lf`.** Rejected. Windows checkouts would still get CRLF in the working tree, which breaks scripts run from WSL or mounted into Linux containers.
- **Git LFS for binary assets.** Deferred. The repository has no large binaries yet. We can adopt LFS in a later ADR if asset size becomes a problem. LFS rules would go in the same `.gitattributes` file.

## References

- [gitattributes documentation](https://git-scm.com/docs/gitattributes)
- [GitHub Linguist: overrides](https://github.com/github-linguist/linguist/blob/main/docs/overrides.md)
- [GitHub Docs: Configuring Git to handle line endings](https://docs.github.com/en/get-started/getting-started-with-git/configuring-git-to-handle-line-endings)
