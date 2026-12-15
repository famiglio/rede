/**
 * @file Compares the version of every plugin manifest with the one of
 * `package.json`, which the release tool writes. Checks by default; writes the
 * version in the manifests with `--fix`.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

/**
 * The manifests that have the version of the plugin.
 */
export const MANIFESTS = [
  '.antigravity-plugin/plugin.json',
  '.claude-plugin/plugin.json',
] as const;

/**
 * The fields of a JSON file.
 */
type Fields = Readonly<Record<string, unknown>>;

/**
 * Reads a JSON file that holds an object.
 *
 * @param root - The folder of the project.
 * @param file - The path of the file, relative to `root`.
 * @returns Its fields.
 */
function readFields(root: string, file: string): Fields {
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(path.join(root, file), 'utf8'));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not read ${file}: ${reason}`, { cause: error });
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error(`${file} must hold a JSON object.`);
  }
  // The check above lets only an object through, and its values stay unknown.
  return data as Fields;
}

/**
 * Sets the version of a manifest, right after its name.
 *
 * @param manifest - The fields of the manifest.
 * @param version - What to write, such as `1.4.0`.
 * @returns The new fields. The others keep their order.
 */
export function setVersion(manifest: Fields, version: string): Fields {
  const { name, version: _, ...others } = manifest;
  return { ...(name !== undefined && { name }), version, ...others };
}

/**
 * Checks the manifests, or updates them with `--fix`, and prints the result.
 *
 * @param args - The arguments of the command line.
 * @param root - The folder that holds `package.json` and the manifests.
 * @returns The exit code: 1 when a manifest has another version, and keeps it.
 */
export function run(args: readonly string[], root: string): number {
  const { values } = parseArgs({
    args: [...args],
    options: { fix: { default: false, type: 'boolean' } },
  });
  const { version } = readFields(root, 'package.json');
  if (typeof version !== 'string' || version === '') {
    throw new Error('package.json must have a version, such as "1.4.0".');
  }

  const outdated = MANIFESTS.map((file) => ({
    fields: readFields(root, file),
    file,
  })).filter(({ fields }) => fields['version'] !== version);
  if (outdated.length === 0) {
    console.log(`Every plugin manifest has version ${version}.`);
    return 0;
  }

  const changes = outdated
    .map(
      ({ fields, file }) =>
        `${file}: ${String(fields['version'] ?? 'missing')} -> ${version}`,
    )
    .join('\n  ');
  if (!values.fix) {
    console.error(`Different from package.json:\n  ${changes}`);
    console.error('Run this script again with --fix to update.');
    return 1;
  }
  for (const { fields, file } of outdated) {
    const text = JSON.stringify(setVersion(fields, version), undefined, 2);
    writeFileSync(path.join(root, file), `${text}\n`);
  }
  console.log(`Updated:\n  ${changes}`);
  return 0;
}

if (import.meta.main) {
  try {
    process.exitCode = run(process.argv.slice(2), process.cwd());
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
