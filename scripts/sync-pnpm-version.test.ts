/**
 * @file Tests the sync-pnpm-version script, with fixed tags and a temporary folder.
 * Never runs pnpm.
 */

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  type DistTags,
  parseDistTags,
  planPnpmVersion,
  readPnpmVersion,
  run,
} from './sync-pnpm-version.ts';

const tags: DistTags = {
  latest: '12.29.0',
  'latest-11': '11.29.1',
  'latest-12': '12.29.0',
  'next-13': '13.0.0-alpha.0',
};

const sameMajor = { allowMajor: false };
const anyMajor = { allowMajor: true };

/**
 * Writes a `package.json` with a package manager.
 *
 * @param folder - The folder of the project.
 * @param packageManager - The value of the field.
 */
function writeManifest(folder: string, packageManager?: string): void {
  writeFileSync(
    path.join(folder, 'package.json'),
    JSON.stringify({ name: 'x', packageManager }),
  );
}

/**
 * Runs the script without pnpm.
 *
 * @param root - The folder of the project.
 * @param args - The arguments of the command line.
 * @param update - What to do instead of `pnpm self-update`.
 * @returns The exit code.
 */
function runScript(
  root: string,
  args: readonly string[],
  update = (folder: string, version: string): void => {
    writeManifest(folder, `pnpm@${version}`);
  },
): number {
  return run({
    args,
    loadRunning: readPnpmVersion,
    loadTags: () => tags,
    root,
    update,
  });
}

describe('planPnpmVersion', () => {
  it('finds the latest release of the same major', () => {
    expect(planPnpmVersion('12.9.0', tags, sameMajor)).toEqual({
      expected: '12.29.0',
      newerMajor: undefined,
    });
  });

  it('reports a newer major, and stays in the current one', () => {
    expect(planPnpmVersion('11.0.0', tags, sameMajor)).toEqual({
      expected: '11.29.1',
      newerMajor: 12,
    });
  });

  it('moves to the newest major with allowMajor', () => {
    expect(planPnpmVersion('11.0.0', tags, anyMajor)).toEqual({
      expected: '12.29.0',
      newerMajor: undefined,
    });
  });

  it.each([sameMajor, anyMajor])(
    'never moves back to an older version with %o',
    (options) => {
      expect(planPnpmVersion('12.30.0', tags, options).expected).toBe(
        '12.30.0',
      );
    },
  );

  it.each(['latest', '^12.0.0', '12', '13.0.0-alpha.0'])(
    'refuses "%s", which is not an exact release',
    (version) => {
      expect(() => planPnpmVersion(version, tags, sameMajor)).toThrow(
        'exact version',
      );
    },
  );

  it('refuses a major without a tag', () => {
    expect(() => planPnpmVersion('99.0.0', tags, sameMajor)).toThrow(
      'no "latest-99" release',
    );
  });

  it('refuses tags without latest', () => {
    expect(() => planPnpmVersion('12.0.0', {}, sameMajor)).toThrow(
      'no "latest" release',
    );
  });
});

describe('parseDistTags', () => {
  it('reads the tags', () => {
    expect(parseDistTags(JSON.stringify(tags))).toEqual(tags);
  });

  it.each(['', 'not JSON'])('refuses "%s", which is not JSON', (output) => {
    expect(() => parseDistTags(output)).toThrow('valid JSON');
  });

  it.each(['null', '[]', '"12.29.0"', '{"latest":12}'])(
    'refuses %s, which does not hold tags',
    (output) => {
      expect(() => parseDistTags(output)).toThrow('the tags of pnpm');
    },
  );
});

describe('the files of a project', () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'sync-pnpm-version-'));
    writeManifest(root, 'pnpm@11.0.0');
  });

  afterEach(() => {
    rmSync(root, { recursive: true });
  });

  it('reads the version, without its hash', () => {
    writeManifest(root, 'pnpm@12.28.0+sha512.abc');

    expect(readPnpmVersion(root)).toBe('12.28.0');
  });

  it.each([undefined, 'npm@12.0.0', 'pnpm'])(
    'refuses %s as the package manager',
    (packageManager) => {
      writeManifest(root, packageManager);

      expect(() => readPnpmVersion(root)).toThrow('must be pnpm');
    },
  );

  describe('run', () => {
    const log = vi.spyOn(console, 'log');
    const error = vi.spyOn(console, 'error');
    const warn = vi.spyOn(console, 'warn');

    beforeEach(() => {
      for (const spy of [log, error, warn]) {
        spy.mockReset().mockReturnValue();
      }
    });

    it('changes nothing without --fix, and says how to fix', () => {
      const file = path.join(root, 'package.json');
      const manifest = readFileSync(file, 'utf8');

      expect(runScript(root, [])).toBe(1);
      expect(readFileSync(file, 'utf8')).toBe(manifest);
      expect(error.mock.calls).toEqual([
        ['Outdated:\n  packageManager: pnpm@11.0.0 -> pnpm@11.29.1'],
        ['Run this script again with --fix to update.'],
      ]);
    });

    it('updates within the same major with --fix', () => {
      expect(runScript(root, ['--fix'])).toBe(0);
      expect(readPnpmVersion(root)).toBe('11.29.1');
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('pnpm 12 is available.'),
      );
    });

    it('moves to a newer major only with --allow-major', () => {
      expect(runScript(root, ['--fix', '--allow-major'])).toBe(0);
      expect(readPnpmVersion(root)).toBe('12.29.0');
      expect(warn).not.toHaveBeenCalled();
    });

    it('passes when the version is up to date', () => {
      writeManifest(root, 'pnpm@12.29.0');

      expect(runScript(root, [])).toBe(0);
      expect(log).toHaveBeenCalledWith('pnpm 12.29.0 is up to date.');
    });

    it('fails when the update leaves the old version', () => {
      expect(() => runScript(root, ['--fix'], () => {})).toThrow(
        'left pnpm@11.0.0 in packageManager',
      );
    });

    it('prints the running version, and warns when it is another one', () => {
      writeManifest(root, 'pnpm@12.29.0');
      const exitCode = run({
        args: [],
        loadRunning: () => '12.26.0',
        loadTags: () => tags,
        root,
        update: writeManifest,
      });

      expect(exitCode).toBe(0);
      expect(log).toHaveBeenCalledWith('pnpm 12.26.0 runs in this project.');
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('packageManager has pnpm@12.29.0 instead.'),
      );
    });

    it('refuses an unknown flag', () => {
      expect(() => runScript(root, ['--lts'])).toThrow('--lts');
    });
  });
});
