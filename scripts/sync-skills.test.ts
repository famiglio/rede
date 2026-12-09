/**
 * @file Tests for sync-skills.ts, the script of the check-skills skill that
 * copies the requirements of each standard into its skills (ADR 0007). Each
 * test writes a small repository to a temporary folder.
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

import { afterEach, beforeEach, describe, it } from 'vitest';

import { lintSkills } from './lint-skills.ts';
import { syncSkills } from './sync-skills.ts';

const STANDARD = `---
id: git-commits
title: Git commits
summary: One logical change per commit.
prefix: COMMITS
labels: [git]
skills: [commit-change]
status: draft
---

# Git commits

## Decision

One logical change per commit.

## Why

Small commits are easy to review.

## Requirements

### Staging

- **COMMITS-1** (must) Each commit holds one logical change, as the
  [naming](./naming.md) standard says.
- **COMMITS-3** (must not) Skip hooks with \`--no-verify\`.

## Adopt it

Install the hooks.
`;

const SKILL = `---
name: commit-change
description: Commit one change. Use when the user asks to commit.
metadata:
  standard: git-commits
---

# Commit a change

Commit one logical change at a time.

## Steps

1. **Commit** without skipping hooks (COMMITS-3).
`;

const BLOCK = `<!-- famiglio:requirements:start git-commits -->
<!-- Copied from the git-commits standard by \`pnpm sync:skills\`. Do not edit. -->

- **COMMITS-1** (must) Each commit holds one logical change, as the naming standard says.
- **COMMITS-3** (must not) Skip hooks with \`--no-verify\`.

<!-- famiglio:requirements:end -->`;

const SKILL_FILE = 'skills/commit-change/SKILL.md';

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
 * Reads the skill of the temporary repository.
 * @returns The content of SKILL.md.
 */
function readSkill(): string {
  return readFileSync(path.join(repository.root, SKILL_FILE), 'utf8');
}

beforeEach(() => {
  repository.root = mkdtempSync(path.join(tmpdir(), 'sync-skills-'));
  write('standards/git-commits.md', STANDARD);
  write(SKILL_FILE, SKILL);
});

afterEach(() => {
  rmSync(repository.root, { recursive: true, force: true });
});

describe('syncSkills', () => {
  it('inserts the block before the first section', () => {
    assert.deepEqual(syncSkills(repository.root), [SKILL_FILE]);
    assert.equal(
      readSkill(),
      SKILL.replace('## Steps', () => `${BLOCK}\n\n## Steps`),
    );
  });

  it('writes each requirement on one line, with links as plain text', () => {
    syncSkills(repository.root);
    assert.match(readSkill(), /change, as the naming standard says\.\n/);
    assert.doesNotMatch(readSkill(), /### Staging|\.\/naming\.md/);
  });

  it('changes nothing the second time', () => {
    syncSkills(repository.root);
    assert.deepEqual(syncSkills(repository.root), []);
  });

  it('replaces a block that differs from the standard', () => {
    write(
      SKILL_FILE,
      SKILL.replace(
        '## Steps',
        () => `${BLOCK.replace('change,', 'edit,')}\n\n## Steps`,
      ),
    );
    assert.deepEqual(syncSkills(repository.root), [SKILL_FILE]);
    assert.equal(
      readSkill(),
      SKILL.replace('## Steps', () => `${BLOCK}\n\n## Steps`),
    );
  });

  it('leaves the block where the skill puts it', () => {
    const moved = SKILL.replace(
      '1. **Commit**',
      () => `${BLOCK.replace('change,', 'edit,')}\n\n1. **Commit**`,
    );
    write(SKILL_FILE, moved);
    syncSkills(repository.root);
    assert.equal(
      readSkill(),
      SKILL.replace('1. **Commit**', () => `${BLOCK}\n\n1. **Commit**`),
    );
  });

  it('skips a skill whose standard does not exist', () => {
    write(SKILL_FILE, SKILL.replace('standard: git-commits', 'standard: x'));
    assert.deepEqual(syncSkills(repository.root), []);
  });

  it('writes a block that lint-skills accepts', () => {
    syncSkills(repository.root);
    const messages = lintSkills(repository.root).map(
      (problem) => problem.message,
    );
    assert.ok(messages.every((message) => !message.includes('requirement')));
  });

  it('reads other directories', () => {
    write('docs/standards/git-commits.md', STANDARD);
    write('agents/commit-change/SKILL.md', SKILL);
    assert.deepEqual(
      syncSkills(repository.root, {
        skills: 'agents',
        standards: 'docs/standards',
      }),
      ['agents/commit-change/SKILL.md'],
    );
  });

  it('ignores requirement markers inside fenced code examples', () => {
    const withExample = [
      SKILL,
      '',
      '```markdown',
      '<!-- famiglio:requirements:start git-commits -->',
      '<!-- famiglio:requirements:end -->',
      '```',
      '',
    ].join('\n');
    write(SKILL_FILE, withExample);
    assert.deepEqual(syncSkills(repository.root), [SKILL_FILE]);
    assert.equal(
      readSkill(),
      withExample.replace('## Steps', () => `${BLOCK}\n\n## Steps`),
    );
  });

  it('throws on an unfenced start marker without a matching end marker', () => {
    const malformed = SKILL.replace(
      '## Steps',
      '<!-- famiglio:requirements:start git-commits -->\n\n## Steps',
    );
    write(SKILL_FILE, malformed);
    assert.throws(
      () => syncSkills(repository.root),
      /Malformed requirement block/,
    );
  });
});
