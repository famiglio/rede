/**
 * @file Tests the sync-plugin-version script, on manifests written to a
 * temporary folder.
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

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  MANIFESTS,
  syncPluginVersion,
  withVersion,
} from './sync-plugin-version.ts';

const folders = { root: '' };

/**
 * Writes a JSON file in the temporary root, creating its folder.
 * @param file The path relative to the root
 * @param value The object to write
 */
function put(file: string, value: unknown): void {
  const target = path.join(folders.root, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, undefined, 2)}\n`);
}

/**
 * Reads the version of a manifest in the temporary root.
 * @param file The path relative to the root
 * @returns The version, if any
 */
function versionOf(file: string): unknown {
  const text = readFileSync(path.join(folders.root, file), 'utf8');
  return (JSON.parse(text) as Record<string, unknown>)['version'];
}

beforeEach(() => {
  folders.root = mkdtempSync(path.join(tmpdir(), 'sync-plugin-version-'));
  put('package.json', { name: '@famiglio/rede', version: '0.4.0' });
});

afterEach(() => {
  rmSync(folders.root, { recursive: true, force: true });
});

describe('withVersion', () => {
  it('puts the version right after the name', () => {
    const result = withVersion({ name: 'rede', license: 'MIT' }, '0.4.0');
    expect(Object.keys(result)).toEqual(['name', 'version', 'license']);
  });

  it('replaces an existing version in place of the old one', () => {
    const result = withVersion(
      { name: 'rede', version: '0.3.0', keywords: ['a'] },
      '0.4.0',
    );
    expect(result).toEqual({ name: 'rede', version: '0.4.0', keywords: ['a'] });
    expect(Object.keys(result)).toEqual(['name', 'version', 'keywords']);
  });

  it('adds the version at the end of a manifest without a name', () => {
    expect(withVersion({ license: 'MIT' }, '1.0.0')).toEqual({
      license: 'MIT',
      version: '1.0.0',
    });
  });
});

describe('syncPluginVersion', () => {
  it('writes the version of package.json into every manifest', async () => {
    for (const manifest of MANIFESTS) put(manifest, { name: 'rede' });
    expect(await syncPluginVersion(folders.root, false)).toEqual([
      ...MANIFESTS,
    ]);
    for (const manifest of MANIFESTS) {
      expect(versionOf(manifest)).toBe('0.4.0');
    }
    expect(await syncPluginVersion(folders.root, true)).toEqual([]);
  });

  it('reports the manifests that differ, unchanged, in check mode', async () => {
    const [, second = '', third = ''] = MANIFESTS;
    for (const manifest of MANIFESTS) {
      put(manifest, { name: 'rede', version: '0.4.0' });
    }
    put(second, { name: 'rede', version: '0.3.0' });
    put(third, { name: 'rede' });
    expect(await syncPluginVersion(folders.root, true)).toEqual([
      second,
      third,
    ]);
    expect(versionOf(second)).toBe('0.3.0');
    expect(versionOf(third)).toBeUndefined();
  });

  it('fails when package.json has no version', async () => {
    put('package.json', { name: '@famiglio/rede' });
    await expect(syncPluginVersion(folders.root, true)).rejects.toThrow(
      'package.json has no version.',
    );
  });
});
