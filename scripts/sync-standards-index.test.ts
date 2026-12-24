/**
 * @file Tests the sync-standards-index script, on a small package in a
 * temporary folder.
 */

import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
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

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { buildIndex } from './sync-standards-index.ts';

const script = path.join(import.meta.dirname, 'sync-standards-index.ts');

// From `printf 'abc' | sha256sum` and `printf '' | sha256sum`.
const ABC_HASH =
  'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
const EMPTY_HASH =
  'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

const README = [
  '# Standards',
  '',
  '## Work together',
  '',
  '| Standard                      | Summary    |',
  '| ----------------------------- | ---------- |',
  '| [Git commits](git-commits.md) | One change |',
  '',
  '## Write code',
  '',
  '| Standard              | Summary |',
  '| --------------------- | ------- |',
  '| [Testing](testing.md) | Tests   |',
  '',
  '## Choose the standards for a project',
  '',
  '- **`all`**, every project: [Git commits](git-commits.md)',
  '- **`node`**, Node.js: [Testing](testing.md)',
  '- **`python`**, Python: [Testing](testing.md)',
  '',
].join('\n');

const EXPECTED = {
  version: '1.2.3',
  standards: [
    {
      name: 'git-commits',
      path: 'standards/git-commits.md',
      title: 'Git commits',
      group: 'Work together',
      appliesTo: ['all'],
      sha256: ABC_HASH,
    },
    {
      name: 'testing',
      path: 'standards/testing.md',
      title: 'Testing',
      group: 'Write code',
      appliesTo: ['node', 'python'],
      sha256: EMPTY_HASH,
    },
  ],
};

describe('sync-standards-index', () => {
  let root: string;
  let index: string;

  /**
   * Writes a file of the package.
   *
   * @param file - The path, relative to the package.
   * @param text - What the file holds.
   */
  function write(file: string, text: string): void {
    writeFileSync(path.join(root, file), text);
  }

  /**
   * Runs the script in the package.
   *
   * @param args - The arguments of the command line.
   * @returns What it printed, and its exit code.
   */
  function run(...args: string[]): SpawnSyncReturns<string> {
    return spawnSync(process.execPath, [script, ...args], {
      cwd: root,
      encoding: 'utf8',
    });
  }

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'sync-standards-index-'));
    index = path.join(root, 'standards', 'index.json');
    mkdirSync(path.join(root, 'standards'));
    write('package.json', '{ "version": "1.2.3" }');
    write('standards/testing.md', '');
    write('standards/git-commits.md', 'abc');
    write('standards/README.md', README);
  });

  afterEach(() => {
    rmSync(root, { recursive: true });
  });

  describe('buildIndex', () => {
    it('lists the standards by name, without the README', () => {
      expect(buildIndex(root)).toEqual(EXPECTED);
    });

    it('leaves out folders and files that are not standards', () => {
      mkdirSync(path.join(root, 'standards', 'old.md'));
      write('standards/index.json', '{}');
      expect(buildIndex(root)).toEqual(EXPECTED);
    });

    it('gives the same hash to a file with CRLF line endings', () => {
      write('standards/testing.md', 'a\nb\n');
      const before = buildIndex(root);
      write('standards/testing.md', 'a\r\nb\r\n');
      write('standards/README.md', README.replaceAll('\n', '\r\n'));
      expect(buildIndex(root)).toEqual(before);
    });

    it.each([
      [
        'is not in a table',
        README.replace('| [Testing](testing.md) | Tests   |\n', ''),
        'Add standards/testing.md to one of the tables',
      ],
      [
        'has no kind',
        README.replaceAll(/^- .*Testing.*\n/gm, ''),
        'Add standards/testing.md to the kinds of project',
      ],
      [
        'is in two rows',
        `${README}\n| [Tests](testing.md) | Again |\n`,
        'testing.md in two rows',
      ],
      [
        'is twice in a kind',
        `${README}- **\`node\`**, again: [Testing](testing.md)\n`,
        'testing.md twice in the kind "node"',
      ],
      [
        'is in all and in another kind',
        `${README}- **\`go\`**, Go: [Git commits](git-commits.md)\n`,
        'git-commits.md in "all" and in other kinds',
      ],
    ])('refuses a standard that %s', (_, readme, message) => {
      write('standards/README.md', readme);
      expect(() => buildIndex(root)).toThrow(message);
    });

    it('refuses a folder without standards', () => {
      rmSync(path.join(root, 'standards', 'testing.md'));
      rmSync(path.join(root, 'standards', 'git-commits.md'));
      expect(() => buildIndex(root)).toThrow('There are no standards');
    });

    it.each(['{}', 'null', '{ "version": "" }', '{ "version": 1 }'])(
      'refuses the package.json %s',
      (text) => {
        write('package.json', text);
        expect(() => buildIndex(root)).toThrow('package.json has no "version"');
      },
    );
  });

  describe('the script', () => {
    it('fails without flags when the index is missing, and does not write it', () => {
      const { status, stderr } = run();
      expect(status).toBe(1);
      expect(stderr).toContain('standards/index.json is missing.');
      expect(stderr).toContain('--fix');
      expect(existsSync(index)).toBe(false);
    });

    it('writes the index with --fix, and then accepts it', () => {
      expect(run('--fix').status).toBe(0);
      expect(JSON.parse(readFileSync(index, 'utf8'))).toEqual(EXPECTED);
      expect(run().status).toBe(0);
    });

    it.each([
      ['a standard changes', 'standards/testing.md', 'new'],
      [
        'a title changes',
        'standards/README.md',
        README.replace('| [Testing]', '| [Tests]'),
      ],
      [
        'a group changes',
        'standards/README.md',
        README.replace('## Write code', '## Code'),
      ],
      [
        'a kind changes',
        'standards/README.md',
        README.replace('`python`', '`go`'),
      ],
      ['the version changes', 'package.json', '{ "version": "1.3.0" }'],
    ])('fails without flags when %s, and changes nothing', (_, file, text) => {
      run('--fix');
      const before = readFileSync(index, 'utf8');
      write(file, text);

      const { status, stderr } = run();
      expect(status).toBe(1);
      expect(stderr).toContain('does not match');
      expect(readFileSync(index, 'utf8')).toBe(before);

      expect(run('--fix').status).toBe(0);
      expect(run().status).toBe(0);
    });

    it('fails when a standard is added without a row in the README', () => {
      run('--fix');
      write('standards/secrets.md', 'new');
      const { status, stderr } = run('--fix');
      expect(status).toBe(1);
      expect(stderr).toContain('Add standards/secrets.md to one of the tables');
    });

    it('fails when a standard is removed', () => {
      run('--fix');
      rmSync(path.join(root, 'standards', 'testing.md'));
      expect(run().status).toBe(1);
    });

    it('prints only the message of an error', () => {
      write('package.json', '{}');
      const { status, stderr } = run();
      expect(status).toBe(1);
      expect(stderr.trim()).toBe('package.json has no "version". Add it.');
    });
  });
});
