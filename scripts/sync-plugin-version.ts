/**
 * @file Keeps the version of the plugin manifests equal to the version of
 * `package.json`, which Changesets bumps. Without arguments it writes the
 * version into every manifest, formatted with Prettier; with `--check` it
 * changes nothing and exits with 1 when a manifest differs. Run from the
 * repository root.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { format, resolveConfig } from 'prettier';

/**
 * The plugin manifests that carry the version, relative to the root.
 */
export const MANIFESTS: readonly string[] = [
  'plugin.json',
  '.claude-plugin/plugin.json',
  '.antigravity-plugin/plugin.json',
  '.codex-plugin/plugin.json',
];

/**
 * Reads a JSON object from a file.
 * @param file The path of the file
 * @returns The parsed object
 */
function readJson(file: string): Record<string, unknown> {
  return JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
}

/**
 * Sets the version of a manifest object, right after its `name`, and keeps
 * the order of the other keys.
 * @param manifest The parsed manifest
 * @param version The version to write
 * @returns A new object with the version
 */
export function withVersion(
  manifest: Readonly<Record<string, unknown>>,
  version: string,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(manifest)) {
    if (key === 'version') continue;
    result[key] = value;
    if (key === 'name') result['version'] = version;
  }
  if (!('version' in result)) result['version'] = version;
  return result;
}

/**
 * Writes or checks the version of every manifest.
 * @param root The repository root
 * @param shouldOnlyCheck Whether to only report the manifests that differ
 * @returns The manifests that differed from `package.json`
 */
export async function syncPluginVersion(
  root: string,
  shouldOnlyCheck: boolean,
): Promise<string[]> {
  const version = readJson(path.join(root, 'package.json'))['version'];
  if (typeof version !== 'string') {
    throw new TypeError('package.json has no version.');
  }
  const differ: string[] = [];
  for (const manifest of MANIFESTS) {
    const file = path.join(root, manifest);
    const parsed = readJson(file);
    if (parsed['version'] === version) continue;
    differ.push(manifest);
    if (shouldOnlyCheck) continue;
    const text = JSON.stringify(withVersion(parsed, version), undefined, 2);
    const options = await resolveConfig(file);
    writeFileSync(file, await format(text, { ...options, filepath: file }));
  }
  return differ;
}

/**
 * Runs the script from the command line.
 */
export async function main(): Promise<void> {
  const shouldOnlyCheck = process.argv.includes('--check');
  const differ = await syncPluginVersion(process.cwd(), shouldOnlyCheck);
  if (shouldOnlyCheck && differ.length > 0) {
    console.error(
      `These manifests differ from the version of package.json: ${differ.join(', ')}. Run node scripts/sync-plugin-version.ts.`,
    );
    process.exitCode = 1;
    return;
  }
  console.log(
    shouldOnlyCheck
      ? 'Every manifest has the version of package.json.'
      : `Updated ${differ.length} manifest(s).`,
  );
}

if (import.meta.main) await main();
