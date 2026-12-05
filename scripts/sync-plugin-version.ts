/**
 * @file Copies the version of package.json into the plugin manifests, which
 * Changesets does not update.
 *
 * With `--check`, it changes nothing, and fails when a manifest has another
 * version.
 */

import { readFileSync, writeFileSync } from 'node:fs';

const manifests = [
  'plugin.json',
  '.claude-plugin/plugin.json',
  '.antigravity-plugin/plugin.json',
];
const versionPattern = /("version":\s*")([^"]*)(")/;

/**
 * Reads the version of a JSON file.
 *
 * @param file - The path of the file.
 * @returns The value of its first `version` field.
 */
function readVersion(file: string): string {
  return versionPattern.exec(readFileSync(file, 'utf8'))?.[2] ?? '';
}

const version = readVersion('package.json');
const check = process.argv.includes('--check');
const different = manifests.filter((file) => readVersion(file) !== version);

if (check) {
  for (const file of different) {
    console.error(
      `${file}: version ${readVersion(file)} differs from package.json (${version}). Run node scripts/sync-plugin-version.ts.`,
    );
  }
  if (different.length > 0) process.exitCode = 1;
} else {
  for (const file of different) {
    const text = readFileSync(file, 'utf8');
    writeFileSync(
      file,
      text.replace(
        versionPattern,
        (_match, start: string, _old, end: string) =>
          `${start}${version}${end}`,
      ),
    );
    console.log(`${file}: ${version}`);
  }
}
