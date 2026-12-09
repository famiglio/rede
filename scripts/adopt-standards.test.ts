/**
 * @file Tests for adopt-standards.ts, the script of the adopt-famiglio skill.
 * Each test writes a rede release and a project to a temporary folder.
 */

import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, it } from 'vitest';

import {
  adoptStandards,
  readAdopted,
  replaceBetween,
  rewriteLinks,
} from '../skills/adopt-famiglio/scripts/adopt-standards.ts';

const GIT_COMMITS = `---
id: git-commits
title: Git commits
summary: One logical change per commit.
prefix: GC
---

# Git commits

## Requirements

### Staging

- **GC-1** (must) A commit holds one logical change, as the
  [naming](./naming.md) standard says.
- **GC-2** (should) Stage paths by name.
- **GC-3** (must not) Stage \`.env\` files.

## Examples

\`\`\`markdown
- **GC-9** (must) Not a requirement: it is in a code block.
\`\`\`

See [ADR 0006](../docs/adr/0006-standards-first-model.md) and the
[secrets](./secrets.md#requirements) standard.
`;

const SECRETS = `---
id: secrets
title: Secrets
summary: No secret in Git.
prefix: SC
---

# Secrets

## Requirements

- **SC-1** (must) Keep secrets out of Git.
`;

const BASE = 'https://github.com/famiglio/rede/blob/v0.4.0';

/**
The temporary folders that each test writes to.
*/
const folders = { rede: '', project: '' };

/**
 * Writes a file.
 * @param file The absolute path.
 * @param content The content of the file.
 */
function write(file: string, content: string): void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
}

/**
 * Reads a file of the project.
 * @param file The path, relative to the project root.
 * @returns The content of the file.
 */
function read(file: string): string {
  return readFileSync(path.join(folders.project, file), 'utf8');
}

/**
 * Adopts standards in the temporary project.
 * @param ids The ids of the standards to copy.
 * @returns The files that were written.
 */
function adopt(...ids: string[]): string[] {
  return adoptStandards(folders.project, ids, {
    from: path.join(folders.rede, 'standards'),
    version: '0.4.0',
  });
}

beforeEach(() => {
  folders.rede = mkdtempSync(path.join(tmpdir(), 'rede-'));
  folders.project = mkdtempSync(path.join(tmpdir(), 'project-'));
  write(path.join(folders.rede, 'standards/git-commits.md'), GIT_COMMITS);
  write(path.join(folders.rede, 'standards/secrets.md'), SECRETS);
});

afterEach(() => {
  rmSync(folders.rede, { recursive: true, force: true });
  rmSync(folders.project, { recursive: true, force: true });
});

describe('rewriteLinks', () => {
  it('points links outside the adopted standards to the release', () => {
    const text = rewriteLinks(GIT_COMMITS, new Set(['git-commits']), BASE);
    assert.match(
      text,
      /\[naming\]\(https:\/\/github\.com\/famiglio\/rede\/blob\/v0\.4\.0\/standards\/naming\.md\)/,
    );
    assert.match(
      text,
      /\(https:\/\/github\.com\/famiglio\/rede\/blob\/v0\.4\.0\/docs\/adr\/0006-standards-first-model\.md\)/,
    );
  });

  it('keeps the links to adopted standards, with their anchors', () => {
    const text = rewriteLinks(
      GIT_COMMITS,
      new Set(['git-commits', 'secrets']),
      BASE,
    );
    assert.match(text, /\[secrets\]\(\.\/secrets\.md#requirements\)/);
  });

  it('keeps absolute links and anchors', () => {
    const text = '[a](https://example.com) [b](#why) [c](mailto:x@y.z)';
    assert.equal(rewriteLinks(text, new Set(), BASE), text);
  });

  it('keeps the links in code blocks and inline code unchanged', () => {
    const code = [
      '```markdown',
      'The standards are in [`docs/standards/`](docs/standards/README.md).',
      '```',
      '',
      '~~~',
      '[naming](./naming.md)',
      '~~~',
      '',
      'Write `[naming](./naming.md)` in a skill.',
    ].join('\n');
    assert.equal(rewriteLinks(code, new Set(), BASE), code);
  });

  it('rewrites the links around code blocks', () => {
    const text = [
      'See [naming](./naming.md).',
      '```',
      '[naming](./naming.md)',
      '```',
      'And [naming](./naming.md), not `[x](./x.md)`.',
    ].join('\n');
    const link = `[naming](${BASE}/standards/naming.md)`;
    assert.equal(
      rewriteLinks(text, new Set(), BASE),
      [
        `See ${link}.`,
        '```',
        '[naming](./naming.md)',
        '```',
        `And ${link}, not \`[x](./x.md)\`.`,
      ].join('\n'),
    );
  });
});

describe('readAdopted', () => {
  it('reads the must requirements on one line, without links', () => {
    assert.deepEqual(readAdopted('git-commits', GIT_COMMITS), {
      id: 'git-commits',
      title: 'Git commits',
      summary: 'One logical change per commit.',
      always: [
        '- **GC-1** (must) A commit holds one logical change, as the naming standard says.',
        '- **GC-3** (must not) Stage `.env` files.',
      ],
    });
  });
});

describe('replaceBetween', () => {
  it('replaces only the text between the markers', () => {
    const text = 'top\n\n<!-- a -->\nold\n<!-- b -->\n\nbottom\n';
    assert.equal(
      replaceBetween(text, '<!-- a -->', '<!-- b -->', 'new', '## H'),
      'top\n\n<!-- a -->\n\nnew\n\n<!-- b -->\n\nbottom\n',
    );
  });

  it('appends the markers under a heading when they are missing', () => {
    assert.equal(
      replaceBetween('# Title\n', '<!-- a -->', '<!-- b -->', 'new', '## H'),
      '# Title\n\n## H\n\n<!-- a -->\n\nnew\n\n<!-- b -->\n',
    );
  });
});

describe('adoptStandards', () => {
  it('copies the standards, and writes the list and AGENTS.md', () => {
    assert.deepEqual(adopt('git-commits'), [
      'docs/standards/git-commits.md',
      'docs/standards/README.md',
      'AGENTS.md',
    ]);
    assert.match(
      read('docs/standards/git-commits.md'),
      /blob\/v0\.4\.0\/standards\/secrets\.md#requirements/,
    );
    assert.match(
      read('docs/standards/README.md'),
      /- \[Git commits\]\(git-commits\.md\): One logical change per commit\./,
    );
    const agents = read('AGENTS.md');
    assert.match(
      agents,
      /^# AGENTS\.md\n\n## Always\n\n<!-- famiglio:always:start -->/,
    );
    assert.match(agents, /### Git commits\n\n- \*\*GC-1\*\*/);
    assert.doesNotMatch(agents, /GC-2|GC-9/);
  });

  it('keeps the rest of AGENTS.md, and adds to the standards already adopted', () => {
    adopt('git-commits');
    const agents = read('AGENTS.md').replace(
      '# AGENTS.md\n',
      '# AGENTS.md\n\n## Project\n\nRun `pnpm test`.\n',
    );
    writeFileSync(path.join(folders.project, 'AGENTS.md'), agents);
    adopt('secrets');
    const updated = read('AGENTS.md');
    assert.match(updated, /## Project\n\nRun `pnpm test`\./);
    assert.match(
      updated,
      /### Git commits[\s\S]*### Secrets\n\n- \*\*SC-1\*\*/,
    );
    assert.equal(updated.match(/famiglio:always:start/g)?.length, 1);
    assert.match(
      read('docs/standards/git-commits.md'),
      /blob\/v0\.4\.0\/standards\/secrets\.md/,
    );
  });

  it('links the local departures of a standard', () => {
    write(
      path.join(folders.project, 'docs/standards/git-commits.local.md'),
      '# Departures\n',
    );
    adopt('git-commits');
    assert.match(
      read('AGENTS.md'),
      /Departures of this project: \[git-commits\.local\.md\]\(docs\/standards\/git-commits\.local\.md\)/,
    );
    assert.doesNotMatch(read('docs/standards/README.md'), /^- .*local/m);
  });

  it('rewrites the list and AGENTS.md without copying when no id is given', () => {
    adopt('git-commits');
    assert.deepEqual(adopt(), ['docs/standards/README.md', 'AGENTS.md']);
  });

  it('refuses a standard that the release does not have', () => {
    assert.throws(
      () => adopt('missing'),
      /The standard "missing" does not exist/,
    );
    assert.equal(existsSync(path.join(folders.project, 'AGENTS.md')), false);
  });

  it('preserves versions from the legacy README format when adopting another standard', () => {
    write(
      path.join(folders.project, 'docs/standards/git-commits.md'),
      GIT_COMMITS,
    );
    write(
      path.join(folders.project, 'docs/standards/README.md'),
      [
        '# Standards',
        '',
        '## Adopted standards',
        '',
        '<!-- famiglio:standards:start -->',
        '',
        'Adopted from [rede 0.4.0](https://github.com/famiglio/rede/tree/v0.4.0/standards). Never edit these copies: record a departure in `<id>.local.md`, or in an ADR (AG-8).',
        '',
        '- [Git commits](git-commits.md): One logical change per commit.',
        '',
        '<!-- famiglio:standards:end -->',
        '',
      ].join('\n'),
    );

    adoptStandards(folders.project, ['secrets'], {
      from: path.join(folders.rede, 'standards'),
      version: '0.5.0',
    });

    const readme = read('docs/standards/README.md');
    assert.match(
      readme,
      /- \[Git commits\]\(git-commits\.md\): One logical change per commit\. \(rede v0\.4\.0\)/,
    );
    assert.match(
      readme,
      /- \[Secrets\]\(secrets\.md\): No secret in Git\. \(rede v0\.5\.0\)/,
    );
  });
});
