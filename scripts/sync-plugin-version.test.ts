/**
 * @file Tests the sync-plugin-version script, with manifests in a temporary folder.
 */

import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MANIFESTS, run, setVersion } from './sync-plugin-version.ts';

const [antigravity, claude] = MANIFESTS;

describe('setVersion', () => {
  it('adds the version right after the name', () => {
    const fields = setVersion({ license: 'MIT', name: 'x' }, '1.4.0');

    expect(Object.entries(fields)).toEqual([
      ['name', 'x'],
      ['version', '1.4.0'],
      ['license', 'MIT'],
    ]);
  });

  it('replaces the old version', () => {
    expect(setVersion({ name: 'x', version: '1.3.0' }, '1.4.0')).toEqual({
      name: 'x',
      version: '1.4.0',
    });
  });

  it('does not add a name that is missing', () => {
    expect(Object.keys(setVersion({}, '1.4.0'))).toEqual(['version']);
  });
});

describe('run', () => {
  const log = vi.spyOn(console, 'log');
  const error = vi.spyOn(console, 'error');
  let root: string;

  /**
   * Writes a file of the project, with its folder.
   *
   * @param file - The path, relative to the project.
   * @param content - The text to write.
   */
  const write = (file: string, content: string): void => {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  };

  /**
   * Reads a file of the project.
   *
   * @param file - The path, relative to the project.
   * @returns Its text.
   */
  const read = (file: string): string =>
    readFileSync(path.join(root, file), 'utf8');

  beforeEach(() => {
    for (const spy of [log, error]) spy.mockReset().mockReturnValue();
    root = mkdtempSync(path.join(tmpdir(), 'sync-plugin-version-'));
    write('package.json', '{"name":"x","version":"1.4.0"}');
    write(antigravity, '{"name":"x","license":"MIT"}');
    write(claude, '{"name":"x","version":"1.3.0"}');
  });

  afterEach(() => {
    rmSync(root, { recursive: true });
  });

  it('changes nothing without --fix, and says how to fix', () => {
    expect(run([], root)).toBe(1);
    expect(read(antigravity)).toBe('{"name":"x","license":"MIT"}');
    expect(read(claude)).toBe('{"name":"x","version":"1.3.0"}');
    expect(error.mock.calls).toEqual([
      [
        `Different from package.json:\n  ${antigravity}: missing -> 1.4.0\n  ${claude}: 1.3.0 -> 1.4.0`,
      ],
      ['Run this script again with --fix to update.'],
    ]);
  });

  it('writes the version in every manifest with --fix', () => {
    expect(run(['--fix'], root)).toBe(0);
    expect(read(antigravity)).toBe(
      '{\n  "name": "x",\n  "version": "1.4.0",\n  "license": "MIT"\n}\n',
    );
    expect(JSON.parse(read(claude))).toEqual({ name: 'x', version: '1.4.0' });
    expect(run([], root)).toBe(0);
  });

  it('does not write a manifest that has the right version', () => {
    const manifest = '{"version":"1.4.0","name":"x"}';
    write(claude, manifest);

    expect(run(['--fix'], root)).toBe(0);
    expect(read(claude)).toBe(manifest);
  });

  it.each(['{"name":"x"}', '{"version":""}', '{"version":14}'])(
    'refuses a package.json without a version: %s',
    (content) => {
      write('package.json', content);

      expect(() => run(['--fix'], root)).toThrow(
        'package.json must have a version',
      );
    },
  );

  it.each(['not JSON', '[]', 'null'])(
    'names the manifest that it cannot use, and writes nothing: %s',
    (content) => {
      write(claude, content);

      expect(() => run(['--fix'], root)).toThrow(claude);
      expect(read(antigravity)).not.toContain('version');
    },
  );

  it('names a manifest that is missing', () => {
    rmSync(path.join(root, claude));

    expect(() => run([], root)).toThrow(`Could not read ${claude}`);
  });

  it('refuses an unknown flag', () => {
    expect(() => run(['--update'], root)).toThrow('--update');
  });
});
