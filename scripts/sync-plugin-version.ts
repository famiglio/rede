/**
 * @file Compares the version of every plugin manifest in the current folder
 * with the one of `package.json`, which the release tool writes. Checks by
 * default; writes the version in the manifests with `--fix`.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

/**
 * The manifests that have the version of the plugin.
 */
export const MANIFESTS = [
  '.antigravity-plugin/plugin.json',
  '.claude-plugin/plugin.json',
  'plugin.json',
] as const;

/**
 * The relative path of one of the supported plugin manifests.
 */
export type ManifestFile = (typeof MANIFESTS)[number];

/**
 * The fields of a JSON file.
 */
type Fields = Readonly<Record<string, unknown>>;

/**
 * Says whether an error means that a file does not exist.
 *
 * @param error - Any thrown value.
 * @returns Whether its code is `ENOENT`.
 */
function isNotFound(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ENOENT'
  );
}

/**
 * Says whether a supported plugin manifest exists in the current folder.
 *
 * @param file - The manifest to check.
 * @returns Whether the file exists.
 */
function hasManifest(file: ManifestFile): boolean {
  switch (file) {
    case '.antigravity-plugin/plugin.json': {
      return existsSync('.antigravity-plugin/plugin.json');
    }
    case '.claude-plugin/plugin.json': {
      return existsSync('.claude-plugin/plugin.json');
    }
    case 'plugin.json': {
      return existsSync('plugin.json');
    }
  }
}

/**
 * Reads the raw text of `package.json` or a supported plugin manifest in the
 * current folder using literal paths.
 *
 * @param file - The file to read.
 * @returns The UTF-8 text of the file.
 */
function readFileText(file: 'package.json' | ManifestFile): string {
  switch (file) {
    case '.antigravity-plugin/plugin.json': {
      return readFileSync('.antigravity-plugin/plugin.json', 'utf8');
    }
    case '.claude-plugin/plugin.json': {
      return readFileSync('.claude-plugin/plugin.json', 'utf8');
    }
    case 'package.json': {
      return readFileSync('package.json', 'utf8');
    }
    case 'plugin.json': {
      return readFileSync('plugin.json', 'utf8');
    }
  }
}

/**
 * Writes the raw text of a supported plugin manifest in the current folder
 * using literal paths.
 *
 * @param file - The manifest to write.
 * @param content - The JSON text to write.
 */
function writeManifestText(file: ManifestFile, content: string): void {
  switch (file) {
    case '.antigravity-plugin/plugin.json': {
      writeFileSync('.antigravity-plugin/plugin.json', content);
      break;
    }
    case '.claude-plugin/plugin.json': {
      writeFileSync('.claude-plugin/plugin.json', content);
      break;
    }
    case 'plugin.json': {
      writeFileSync('plugin.json', content);
      break;
    }
  }
}

/**
 * Reads a JSON file in the current folder that holds an object.
 *
 * @param file - The file to read.
 * @returns Its fields.
 */
function readFields(file: 'package.json' | ManifestFile): Fields {
  let data: unknown;
  try {
    data = JSON.parse(readFileText(file));
  } catch (error) {
    if (file === 'package.json' && isNotFound(error)) {
      throw new Error('package.json does not exist in the current folder.', {
        cause: error,
      });
    }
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
 * Sets the version of a manifest, right after its `$schema` (if any) and name.
 *
 * @param manifest - The fields of the manifest.
 * @param version - What to write, such as `1.4.0`.
 * @returns The new fields. The others keep their order.
 */
export function setVersion(manifest: Fields, version: string): Fields {
  const { $schema, name, version: _, ...others } = manifest;
  return {
    ...($schema !== undefined && { $schema }),
    ...(name !== undefined && { name }),
    version,
    ...others,
  };
}

/**
 * Checks the manifests in the current folder, or updates them with `--fix`,
 * and prints the result.
 *
 * @param args - The arguments of the command line.
 * @returns The exit code: 1 when a manifest has another version, and keeps it.
 */
export function run(args: readonly string[]): number {
  const { values } = parseArgs({
    args: [...args],
    options: { fix: { default: false, type: 'boolean' } },
  });
  const { version } = readFields('package.json');
  if (typeof version !== 'string' || version === '') {
    throw new Error('package.json must have a version, such as "1.4.0".');
  }

  const present: ManifestFile[] = [];
  const missing: ManifestFile[] = [];
  for (const file of MANIFESTS) {
    if (hasManifest(file)) {
      present.push(file);
    } else {
      missing.push(file);
    }
  }
  if (present.length === 0) {
    throw new Error(
      `No plugin manifest found in the current folder. Expected ${MANIFESTS.join(' or ')}.`,
    );
  }
  for (const file of missing) {
    console.warn(
      `Skipping ${file}: file does not exist in the current folder.`,
    );
  }

  const outdated = present
    .map((file) => ({
      fields: readFields(file),
      file,
    }))
    .filter(({ fields }) => fields['version'] !== version);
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
    writeManifestText(file, `${text}\n`);
  }
  console.log(`Updated:\n  ${changes}`);
  return 0;
}

if (import.meta.main) {
  try {
    process.exitCode = run(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
