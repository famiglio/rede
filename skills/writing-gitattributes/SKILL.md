---
name: writing-gitattributes
description: Add or fix a .gitattributes file that stores text files with LF line endings and marks binary files. Use when setting up a repository, when diffs show every line as changed, or when files have mixed CRLF and LF line endings.
license: MIT
compatibility: Requires git >= 2.40.
metadata:
  author: famiglio
  category: tooling
---

# Writing .gitattributes

Give every computer the same line endings by committing the policy in `.gitattributes`, instead of relying on each person's Git settings.

## Prerequisites

- The working tree is clean (`git status --short` prints nothing). Otherwise, ask the user to commit or stash their changes first.

## Procedure

1. **Read the existing file.** If `.gitattributes` exists, keep its other rules and change only the lines below.
2. **Write the rules.** Start with this baseline:

   ```gitattributes
   * text=auto eol=lf
   
   *.bat text eol=crlf
   *.cmd text eol=crlf
   
   *.ico binary
   *.png binary
   *.jpg binary
   *.jpeg binary
   *.gif binary
   *.webp binary
   *.woff binary
   *.woff2 binary
   *.pdf binary
   ```

   - `* text=auto eol=lf` stores text files with LF line endings and checks them out with LF on every system.
   - Windows batch files need CRLF line endings to run correctly.
   - `binary` turns off line-ending conversion and text diffs. Add a line for each other binary format that the repository holds, such as `*.zip`, `*.ttf`, or `*.mp4`.
   - Keep SVG files as text: they are XML, and their diffs are readable.

3. **Normalize the files that are already in Git**, and commit the result as its own change:

   ```bash
   git add .gitattributes
   git add --renormalize .
   git status --short
   git commit -m "chore: normalize line endings"
   ```

4. **Refresh the working tree**, so the local files get the new line endings too. Git only rewrites them on checkout. This command discards uncommitted changes, so run it only on a clean working tree, and ask the user first:

   ```bash
   git rm -r --cached --quiet . && git reset --hard --quiet
   ```

## Verification

```bash
git ls-files --eol | grep -E 'i/crlf|i/mixed'
git check-attr text eol -- path/to/file
```

The first command prints nothing when every text file is stored with LF. The second shows which rules apply to one file.
