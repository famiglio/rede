/**
 * @file Reads the version of the package.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Reads the version of the package.
 *
 * @param root - The folder of the package.
 * @returns The version in `package.json`.
 */
export function readVersion(root: string): string {
  const manifest: unknown = JSON.parse(
    readFileSync(path.join(root, 'package.json'), 'utf8'),
  );

  // The file can hold anything, so check the version before using it.
  if (
    typeof manifest !== 'object' ||
    manifest === null ||
    !('version' in manifest) ||
    typeof manifest.version !== 'string' ||
    manifest.version === ''
  ) {
    throw new Error('package.json has no "version". Add it.');
  }

  return manifest.version;
}
