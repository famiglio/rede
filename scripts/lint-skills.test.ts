/**
 * @file Tests for lint-skills.ts, the script of the check-skills skill. Each
 * test writes a small repository to a temporary folder and checks the
 * problems that it reports.
 */

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, it } from 'vitest';

import { lintSkills, type Options } from './lint-skills.ts';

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

<!-- famiglio:requirements:start git-commits -->
<!-- Copied from the git-commits standard by \`pnpm sync:skills\`. Do not edit. -->

- **COMMITS-1** (must) Each commit holds one logical change.
- **COMMITS-3** (must not) Skip hooks with \`--no-verify\`.

<!-- famiglio:requirements:end -->

## Steps

1. **Stage** the files of one change (COMMITS-1).
2. **Commit** without skipping hooks (COMMITS-3). Read [the rules](references/rules.md).

## References

| File                            | Read it to              |
| ------------------------------- | ----------------------- |
| [rules.md](references/rules.md) | Look up the rules.      |
`;

/**
The values that rede requires of every skill.
*/
const REDE_OPTIONS: Options = { license: 'MIT', author: 'famiglio' };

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
 * @param options The options of the linter. By default, the values that rede
 * requires: license MIT and author famiglio.
 * @returns The messages, as `file:line message`.
 */
function lint(options: Options = REDE_OPTIONS): string[] {
  return lintSkills(repository.root, options).map(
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
  repository.root = mkdtempSync(path.join(tmpdir(), 'lint-skills-'));
});

afterEach(() => {
  rmSync(repository.root, { recursive: true, force: true });
});

describe('lintSkills', () => {
  it('accepts a repository without skills', () => {
    assert.deepEqual(lint(), []);
  });

  it('accepts a standard and its skill', () => {
    writeValidPair();
    assert.deepEqual(lint(), []);
  });

  it('checks license and author only when they are given', () => {
    writeValidPair();
    write(
      'skills/commit-change/SKILL.md',
      SKILL.replace('license: MIT\n', '').replace(
        'author: famiglio',
        'author: acme',
      ),
    );
    assert.deepEqual(lint({}), []);
  });

  it('checks the skills and standards of other directories', () => {
    write('docs/standards/git-commits.md', STANDARD);
    write('.agents/skills/commit-change/SKILL.md', SKILL);
    write('.agents/skills/commit-change/references/rules.md', '# Rules\n');
    assert.deepEqual(
      lint({ skills: '.agents/skills', standards: 'docs/standards' }),
      [],
    );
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
      'skills/commit-change/SKILL.md:25 Broken link: references/rules.md',
      'skills/commit-change/SKILL.md:31 Broken link: references/rules.md',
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
      'skills/commit-change/SKILL.md:25 COMMITS-2 does not exist in standards/git-commits.md.',
    ]);
  });

  it('reports a skill without the requirement block', () => {
    writeValidPair();
    const skill = SKILL.replace(
      /<!-- famiglio:requirements:start[\s\S]*?requirements:end -->\n\n/,
      '',
    );
    write('skills/commit-change/SKILL.md', skill);
    assert.deepEqual(lint(), [
      'skills/commit-change/SKILL.md:9 Missing the requirement block of standards/git-commits.md. Run `pnpm sync:skills` (sync-skills.ts).',
    ]);
  });

  it('reports a requirement block that differs from the standard', () => {
    writeValidPair();
    write(
      'standards/git-commits.md',
      STANDARD.replace(
        'one logical change.\n-',
        'one logical change,\n  and only one.\n-',
      ),
    );
    assert.deepEqual(lint(), [
      'skills/commit-change/SKILL.md:14 The requirement block differs from standards/git-commits.md. Run `pnpm sync:skills` (sync-skills.ts).',
    ]);
  });

  it('accepts a block that Prettier wrapped', () => {
    writeValidPair();
    write(
      'skills/commit-change/SKILL.md',
      SKILL.replace(
        'holds one logical change.',
        'holds one\n  logical change.',
      ),
    );
    assert.deepEqual(lint(), []);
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

  it('reports missing placeholder-like links outside template files', () => {
    writeValidPair();
    write(
      'skills/commit-change/SKILL.md',
      SKILL.replace(
        'Read [the rules](references/rules.md).',
        'Read [the rules](references/rules.md), [topic](references/topic.md), and [commits](./commit-messages.md).',
      ),
    );
    assert.deepEqual(lint(), [
      'skills/commit-change/SKILL.md:25 Broken link: references/topic.md',
      'skills/commit-change/SKILL.md:25 Broken link: ./commit-messages.md',
    ]);
  });

  it('accepts placeholder links in the template references', () => {
    write(
      'standards/git-commits.md',
      STANDARD.replace('skills: [commit-change]', 'skills: [write-skills]'),
    );
    write(
      'skills/write-skills/SKILL.md',
      [
        '---',
        'name: write-skills',
        'description: Write a skill. Use when the user asks to write a skill.',
        'license: MIT',
        'metadata:',
        '  author: famiglio',
        '  standard: git-commits',
        '---',
        '',
        '# Write Skills',
        '',
        '<!-- famiglio:requirements:start git-commits -->',
        '<!-- Copied from the git-commits standard by `pnpm sync:skills`. Do not edit. -->',
        '',
        '- **COMMITS-1** (must) Each commit holds one logical change.',
        '- **COMMITS-3** (must not) Skip hooks with `--no-verify`.',
        '',
        '<!-- famiglio:requirements:end -->',
        '',
        '## Steps',
        '',
        '1. **Copy** [template.md](references/template.md).',
        '',
        '## References',
        '',
        '| File                              | Read it to          |',
        '| --------------------------------- | ------------------- |',
        '| [template.md](references/template.md) | Use the template. |',
        '',
      ].join('\n'),
    );
    write(
      'skills/write-skills/references/template.md',
      '# Template\n\nSee [topic](references/topic.md).\n',
    );
    assert.deepEqual(lint(), []);
  });
});
