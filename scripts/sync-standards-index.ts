/**
 * @file Checks that `standards/index.json` lists every standard of the current
 * folder, with the version of `package.json`, the hash of each file, and what
 * `standards/README.md` says about it, so that other tools can choose the
 * standards of a project, and tell an old copy from an edited one. Writes it
 * again with `--fix`.
 */

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const FOLDER = 'standards';
const INDEX = `${FOLDER}/index.json`;
const README = `${FOLDER}/README.md`;

/**
 * The kind of the standards that every project needs.
 */
const EVERY_PROJECT = 'all';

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
   * The name for people, such as `Git commits`.
   */
  readonly title: string;
  /**
   * The section of `standards/README.md` that lists it, such as
   * `Work together`.
   */
  readonly group: string;
  /**
   * The kinds of project that need it, such as `node`, or only `all`.
   */
  readonly appliesTo: readonly string[];
  /**
   * The SHA-256 hash of the file with LF line endings, as Git stores it, in
   * lowercase hexadecimal.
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
 * What `standards/README.md` says about one standard.
 */
type Description = Pick<StandardEntry, 'appliesTo' | 'group' | 'title'>;

/**
 * Reads the kinds of project that need each standard, from the list of
 * `standards/README.md`.
 *
 * @param lines - The lines of the page.
 * @returns The kinds of each standard, by its name.
 */
function readKinds(lines: readonly string[]): Map<string, string[]> {
  const kinds = new Map<string, string[]>();
  for (const line of lines) {
    const kind = /^- \*\*`([a-z-]+)`\*\*/.exec(line)?.[1];
    if (kind === undefined) continue;
    for (const [, name = ''] of line.matchAll(/\]\(([^)#/]+)\.md\)/g)) {
      const others = kinds.get(name) ?? [];
      if (others.includes(kind)) {
        throw new Error(
          `${README} has ${name}.md twice in the kind "${kind}".`,
        );
      }
      kinds.set(name, [...others, kind]);
    }
  }
  return kinds;
}

/**
 * Reads what `standards/README.md` says about each standard.
 *
 * @param root - The folder of the package.
 * @returns The descriptions, by the name of the standard.
 */
function readDescriptions(root: string): Map<string, Description> {
  const lines = readFileSync(path.join(root, README), 'utf8').split(/\r?\n/);
  const kinds = readKinds(lines);
  const descriptions = new Map<string, Description>();
  let group = '';
  for (const line of lines) {
    group = /^## (.+)$/.exec(line)?.[1]?.trim() ?? group;
    const [, title, name] =
      /^\| *\[([^\]]+)\]\(([^)#/]+)\.md\)/.exec(line) ?? [];
    if (title === undefined || name === undefined) continue;
    if (descriptions.has(name)) {
      throw new Error(`${README} has ${name}.md in two rows. Keep one.`);
    }
    const appliesTo = kinds.get(name) ?? [];
    if (appliesTo.length > 1 && appliesTo.includes(EVERY_PROJECT)) {
      throw new Error(
        `${README} has ${name}.md in "${EVERY_PROJECT}" and in other kinds. Keep only "${EVERY_PROJECT}", or remove it from there.`,
      );
    }
    descriptions.set(name, { title, group, appliesTo });
  }
  return descriptions;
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
  const descriptions = readDescriptions(root);
  return {
    version,
    standards: names.map((name) => {
      const file = `${FOLDER}/${name}.md`;
      const description = descriptions.get(name);
      if (description === undefined) {
        throw new Error(`Add ${file} to one of the tables of ${README}.`);
      }
      if (description.appliesTo.length === 0) {
        throw new Error(
          `Add ${file} to the kinds of project that need it, in ${README}.`,
        );
      }
      // Git can check out the file with CRLF on Windows.
      const text = readFileSync(path.join(root, file), 'utf8');
      const sha256 = createHash('sha256')
        .update(text.replaceAll('\r\n', '\n'))
        .digest('hex');
      return { name, path: file, ...description, sha256 };
    }),
  };
}

/**
 * Writes the index as text, in the format that Prettier accepts: a short list
 * stays on one line.
 *
 * @param index - What `buildIndex` returned.
 * @returns The text of `standards/index.json`.
 */
function formatIndex(index: StandardsIndex): string {
  const text = JSON.stringify(index, undefined, 2).replaceAll(
    /"appliesTo": \[[^\]]*\]/g,
    (list) =>
      list.replaceAll(/\s+/g, ' ').replace('[ ', '[').replace(' ]', ']'),
  );
  return `${text}\n`;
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
  const expected = formatIndex(buildIndex(root));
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
    `${INDEX} ${current === undefined ? 'is missing' : 'does not match the standards, their README.md, or the version of package.json'}.\nRun this script again with --fix to update.`,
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
