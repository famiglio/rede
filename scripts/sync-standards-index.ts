/**
 * @file Checks that `standards/index.json` lists every standard of the current
 * folder, with the version of `package.json` and the hash of each file, so
 * that other tools can tell an old copy from an edited one. Writes it again
 * with `--fix`.
 */

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const FOLDER = 'standards';
const INDEX = `${FOLDER}/index.json`;

/**
 * One standard in the index.
 */
export interface StandardEntry {
  /**
   * The name of the file, without its extension.
   */
  readonly name: string;
  /**
   * The path from the root of the package, with `/` on every system.
   */
  readonly path: string;
  /**
   * The SHA-256 hash of the bytes of the file, in lowercase hexadecimal.
   */
  readonly sha256: string;
}

/**
 * What `standards/index.json` holds.
 */
export interface StandardsIndex {
  /**
   * The version of rede that the standards come from.
   */
  readonly version: string;
  /**
   * The standards, sorted by name.
   */
  readonly standards: readonly StandardEntry[];
}

/**
 * Reads the version of the package.
 *
 * @param root - The folder of the package.
 * @returns The version in `package.json`.
 */
function readVersion(root: string): string {
  const manifest: unknown = JSON.parse(
    readFileSync(path.join(root, 'package.json'), 'utf8'),
  );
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

/**
 * Builds the index from the files of a package.
 *
 * @param root - The folder of the package.
 * @returns The index that the package must have.
 */
export function buildIndex(root: string): StandardsIndex {
  const version = readVersion(root);
  const names = readdirSync(path.join(root, FOLDER), { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith('.md') &&
        entry.name !== 'README.md',
    )
    .map((entry) => path.basename(entry.name, '.md'))
    // A fixed locale: the order is the same on every computer.
    .toSorted((a, b) => a.localeCompare(b, 'en'));
  if (names.length === 0) {
    throw new Error(
      `There are no standards in ${FOLDER}/. Run this script in the main folder of rede.`,
    );
  }
  return {
    version,
    standards: names.map((name) => {
      const file = `${FOLDER}/${name}.md`;
      const sha256 = createHash('sha256')
        .update(readFileSync(path.join(root, file)))
        .digest('hex');
      return { name, path: file, sha256 };
    }),
  };
}

/**
 * Runs the script from the command line.
 */
function main(): void {
  const { values } = parseArgs({
    options: { fix: { type: 'boolean', default: false } },
  });
  const root = process.cwd();
  const file = path.join(root, INDEX);
  const expected = `${JSON.stringify(buildIndex(root), undefined, 2)}\n`;
  const current = existsSync(file) ? readFileSync(file, 'utf8') : undefined;

  if (current === expected) {
    console.log(`${INDEX} matches the standards.`);
    return;
  }
  if (values.fix) {
    writeFileSync(file, expected);
    console.log(`Updated ${INDEX}.`);
    return;
  }
  console.error(
    `${INDEX} ${current === undefined ? 'is missing' : 'does not match the standards, or the version of package.json'}.\nRun this script again with --fix to update.`,
  );
  process.exitCode = 1;
}

if (import.meta.main) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
