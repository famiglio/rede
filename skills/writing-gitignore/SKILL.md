---
name: writing-gitignore
description: Write or fix a .gitignore file that keeps dependencies, build output, secrets, and logs out of Git. Use when setting up a repository, when git status lists files that should not be committed, or when an ignored file is still tracked.
license: MIT
compatibility: Requires git >= 2.40.
metadata:
  author: famiglio
  category: tooling
---

# Writing .gitignore

Keep files that the project generates, or that hold local secrets, out of the repository.

## Prerequisites

- Know the languages and tools of the project. Read its manifests, such as `package.json`, `pyproject.toml`, or `Cargo.toml`.

## Procedure

1. **Read the existing `.gitignore`.** Keep its rules, and add only what is missing.
2. **Start from the template for the stack**, from <https://github.com/github/gitignore>, when the repository has no `.gitignore`.
3. **Ignore what the project creates:**
   - dependencies, such as `node_modules/` or `.venv/`;
   - build output, such as `dist/`, `build/`, or `.next/`;
   - caches and reports, such as `.turbo/`, `coverage/`, or `*.tsbuildinfo`;
   - logs, such as `*.log`;
   - local secrets, with an example file kept:

     ```gitignore
     .env
     .env.*
     !.env.example
     ```

4. **Leave personal files to each person.** Files that an operating system or editor creates, such as `.DS_Store` or `.idea/`, belong in the global ignore file `~/.config/git/ignore`. Add them to the repository only if the project asks for it.
5. **Never ignore lockfiles**, such as `pnpm-lock.yaml` or `uv.lock`. They make installs repeatable.
6. **Write patterns that do what you expect:**
   - A leading `/` matches only at the root: `/build` ignores `build/` at the root, not `src/build/`.
   - A trailing `/` matches only directories.
   - `!` cannot bring back a file inside an ignored directory. Ignore the contents instead: write `dist/*`, then `!dist/keep/`.

7. **Stop tracking files that are now ignored.** List them, and ask the user before you remove them from Git:

   ```bash
   git ls-files --cached --ignored --exclude-standard
   git rm --cached path/to/file
   ```

   `git rm --cached` keeps the file on this computer, but deletes it from the computers of people who pull the commit. If the file holds a secret, tell the user to rotate the secret: it stays in the Git history.

## Verification

```bash
git ls-files --cached --ignored --exclude-standard
git status --short --untracked-files=all
git check-ignore -v path/to/file
```

The first command prints nothing. The second lists no generated files or secrets. The third shows which rule applies to a file; a rule that starts with `!` means that the file is not ignored.
