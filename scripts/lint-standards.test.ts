/**
 * @file Tests for scripts/lint-standards.ts. Each test writes a small
 * repository to a temporary folder and checks the problems that it reports.
 */

import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { lintStandards } from './lint-standards.ts';

const TEMPLATE = readFileSync(
  path.join(
    import.meta.dirname,
    '..',
    'skills',
    'write-standards',
    'references',
    'template.md',
  ),
  'utf8',
);

const OTHER_STANDARD = `---
id: another-standard
title: Another standard
summary: A second standard, linked from the template.
prefix: OTHER
labels: [workflow]
skills: []
status: draft
---

# Another standard

## Decision

Text.

## Why

Text.

## Requirements

- **OTHER-1** (must) Text.

## Adopt it

Text.
`;

const STANDARD = `---
id: git-commits
title: Git commits
summary: One logical change per commit.
prefix: COMMITS
labels: [git, workflow]
skills: [commit-change]
status: adopted
---

# Git commits

## Decision

One logical change per commit.

## Why

Small commits are easy to review and to revert.

## Requirements

- **COMMITS-1** (must) Each commit holds one logical change.
- **COMMITS-3** (must not) Skip hooks with \`--no-verify\`.

## Adopt it

Install the hooks.
`;

const SKILL = `---
name: commit-change
description: Commit one logical change with a message that passes Commitlint. Use when the user asks to commit staged changes.
license: MIT
metadata:
  author: famiglio
  standard: git-commits
---

# Commit a change

Commit one logical change at a time.

## Steps

1. **Stage** the files of one change (COMMITS-1).
2. **Commit** without skipping hooks (COMMITS-3). Read [the rules](references/rules.md).

## References

| File                            | Read it to              |
| ------------------------------- | ----------------------- |
| [rules.md](references/rules.md) | Look up the rules.      |
`;

/**
The temporary repository that each test writes to.
*/
const repository = { root: '' };

/**
 * Writes a file under the temporary repository root.
 * @param file The path, relative to the root.
 * @param content The content of the file.
 */
function write(file: string, content: string): void {
  mkdirSync(path.dirname(path.join(repository.root, file)), {
    recursive: true,
  });
  writeFileSync(path.join(repository.root, file), content);
}

/**
 * Runs the linter on the temporary repository.
 * @returns The messages, as `file:line message`.
 */
function lint(): string[] {
  return lintStandards(repository.root).map(
    (problem) => `${problem.file}:${problem.line} ${problem.message}`,
  );
}

/**
Writes a valid standard and its skill.
*/
function writeValidPair(): void {
  write('standards/git-commits.md', STANDARD);
  write('skills/commit-change/SKILL.md', SKILL);
  write('skills/commit-change/references/rules.md', '# Rules\n');
}

beforeEach(() => {
  repository.root = mkdtempSync(path.join(tmpdir(), 'lint-standards-'));
});

afterEach(() => {
  rmSync(repository.root, { recursive: true, force: true });
});

describe('lintStandards', () => {
  it('accepts a repository without standards or skills', () => {
    assert.deepEqual(lint(), []);
  });

  it('accepts the standard template', () => {
    write('standards/topic-name.md', TEMPLATE);
    write('standards/another-standard.md', OTHER_STANDARD);
    assert.deepEqual(lint(), []);
  });

  it('accepts a standard and its skill', () => {
    writeValidPair();
    assert.deepEqual(lint(), []);
  });

  it('ignores standards/README.md', () => {
    write('standards/README.md', '# Standards\n');
    assert.deepEqual(lint(), []);
  });

  it('reports a wrong id, prefix and status', () => {
    write(
      'standards/git-commits.md',
      STANDARD.replace('id: git-commits', 'id: commits')
        .replace('prefix: COMMITS', 'prefix: commits')
        .replace('status: adopted', 'status: final')
        .replace('skills: [commit-change]', 'skills: []'),
    );
    assert.deepEqual(lint(), [
      'standards/git-commits.md:1 "id" must be "git-commits", the file name.',
      'standards/git-commits.md:1 "prefix" must be 2 to 10 capital letters or digits.',
      'standards/git-commits.md:1 "status" must be draft, adopted or deprecated.',
    ]);
  });

  it('reports a missing frontmatter', () => {
    write('standards/git-commits.md', '# Git commits\n');
    assert.ok(
      lint().includes('standards/git-commits.md:1 Missing YAML frontmatter.'),
    );
  });

  it('reports sections that are missing, unknown or out of order', () => {
    write(
      'standards/git-commits.md',
      STANDARD.replace(
        '## Why\n\nSmall commits are easy to review and to revert.\n\n',
        '',
      )
        .replace('## Adopt it', '## Notes\n\nText.\n\n## Adopt it')
        .concat('\n## Decision\n\nAgain.\n'),
    );
    write('skills/commit-change/SKILL.md', SKILL);
    write('skills/commit-change/references/rules.md', '# Rules\n');
    assert.deepEqual(lint(), [
      'standards/git-commits.md:1 Missing the "## Why" section.',
      'standards/git-commits.md:22 Unknown section "Notes".',
      'standards/git-commits.md:30 Duplicate section "Decision".',
    ]);
  });

  it('reports a heading that does not match the title', () => {
    write(
      'standards/git-commits.md',
      STANDARD.replace('# Git commits', '# Commits'),
    );
    write('skills/commit-change/SKILL.md', SKILL);
    write('skills/commit-change/references/rules.md', '# Rules\n');
    assert.deepEqual(lint(), [
      'standards/git-commits.md:11 The "#" heading must match "title".',
    ]);
  });

  it('reports malformed, foreign and duplicate requirement IDs', () => {
    write(
      'standards/git-commits.md',
      STANDARD.replace(
        '- **COMMITS-3** (must not) Skip hooks with `--no-verify`.',
        () =>
          [
            '- **COMMITS-1** (must) Duplicate.',
            '- **QC-1** (must) Foreign prefix.',
            '- COMMITS-4 must be bold.',
            '- **COMMITS-3** (must not) Skip hooks with `--no-verify`.',
          ].join('\n'),
      ),
    );
    write('skills/commit-change/SKILL.md', SKILL);
    write('skills/commit-change/references/rules.md', '# Rules\n');
    assert.deepEqual(lint(), [
      'standards/git-commits.md:24 Duplicate requirement ID COMMITS-1.',
      'standards/git-commits.md:25 QC-1 must use the prefix COMMITS.',
      'standards/git-commits.md:26 A requirement must read "- **PREFIX-N** (must|must not|should|should not|may) text".',
      'standards/git-commits.md:26 COMMITS-4 does not exist in standards/git-commits.md.',
    ]);
  });

  it('ignores requirement-like lines in code blocks', () => {
    write(
      'standards/git-commits.md',
      STANDARD.replace(
        '## Adopt it',
        '```text\n- not a requirement\n## Not a section\n```\n\n## Adopt it',
      ),
    );
    write('skills/commit-change/SKILL.md', SKILL);
    write('skills/commit-change/references/rules.md', '# Rules\n');
    assert.deepEqual(lint(), []);
  });

  it('reports a duplicate prefix', () => {
    writeValidPair();
    write(
      'standards/git-history.md',
      STANDARD.replace('id: git-commits', 'id: git-history').replace(
        'skills: [commit-change]',
        'skills: []',
      ),
    );
    assert.deepEqual(lint(), [
      'standards/git-history.md:1 The prefix COMMITS is already used by standards/git-commits.md.',
    ]);
  });

  it('reports a skill with invalid frontmatter', () => {
    write('standards/git-commits.md', STANDARD);
    write(
      'skills/commit-change/SKILL.md',
      SKILL.replace('name: commit-change', 'name: commit')
        .replace(' Use when the user asks to commit staged changes.', '')
        .replace('license: MIT', 'license: ISC')
        .replace('author: famiglio', 'author: someone'),
    );
    write('skills/commit-change/references/rules.md', '# Rules\n');
    assert.deepEqual(lint(), [
      'skills/commit-change/SKILL.md:1 "name" must be "commit-change", the folder name.',
      'skills/commit-change/SKILL.md:1 "description" must say "Use when …" to name its triggers.',
      'skills/commit-change/SKILL.md:1 "license" must be "MIT".',
      'skills/commit-change/SKILL.md:1 "metadata.author" must be "famiglio".',
    ]);
  });

  it('reports a skill without steps or a linked reference', () => {
    write('standards/git-commits.md', STANDARD);
    write(
      'skills/commit-change/SKILL.md',
      SKILL.replace('## Steps', '## Procedure'),
    );
    write('skills/commit-change/references/rules.md', '# Rules\n');
    write('skills/commit-change/references/extra.md', '# Extra\n');
    assert.deepEqual(lint(), [
      'skills/commit-change/SKILL.md:1 Missing the "## Steps" section.',
      'skills/commit-change/SKILL.md:1 references/extra.md is not linked from SKILL.md.',
    ]);
  });

  it('reports a skill folder without SKILL.md', () => {
    write('skills/empty/README.md', '# Empty\n');
    assert.deepEqual(lint(), ['skills/empty:1 Missing SKILL.md.']);
  });

  it('reports a broken relative link', () => {
    write('standards/git-commits.md', STANDARD);
    write('skills/commit-change/SKILL.md', SKILL);
    assert.deepEqual(lint(), [
      'skills/commit-change/SKILL.md:17 Broken link: references/rules.md',
      'skills/commit-change/SKILL.md:23 Broken link: references/rules.md',
    ]);
  });

  it('reports a skill whose standard does not exist', () => {
    write('skills/commit-change/SKILL.md', SKILL);
    write('skills/commit-change/references/rules.md', '# Rules\n');
    assert.deepEqual(lint(), [
      'skills/commit-change/SKILL.md:1 The standard "git-commits" does not exist.',
    ]);
  });

  it('reports a standard that does not list its skill', () => {
    write(
      'standards/git-commits.md',
      STANDARD.replace('skills: [commit-change]', 'skills: []'),
    );
    write('skills/commit-change/SKILL.md', SKILL);
    write('skills/commit-change/references/rules.md', '# Rules\n');
    assert.deepEqual(lint(), [
      'standards/git-commits.md:1 "skills" must list "commit-change", which names this standard.',
    ]);
  });

  it('reports a listed skill that does not exist', () => {
    write('standards/git-commits.md', STANDARD);
    assert.deepEqual(lint(), [
      'standards/git-commits.md:1 The skill "commit-change" does not exist.',
    ]);
  });

  it('reports a cited requirement ID that does not exist', () => {
    writeValidPair();
    write(
      'skills/commit-change/SKILL.md',
      SKILL.replace('(COMMITS-3)', '(COMMITS-2)'),
    );
    assert.deepEqual(lint(), [
      'skills/commit-change/SKILL.md:17 COMMITS-2 does not exist in standards/git-commits.md.',
    ]);
  });

  it('ignores IDs whose prefix is not a standard, such as UTF-8', () => {
    writeValidPair();
    write(
      'skills/commit-change/SKILL.md',
      SKILL.replace(
        'Commit one logical change at a time.',
        'Files are UTF-8 and dates ISO-8601.',
      ),
    );
    assert.deepEqual(lint(), []);
  });
});
