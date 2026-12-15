/**
 * @file Compares the Node.js version of `.nvmrc` and `engines.node` of
 * `package.json` with the latest release. Checks by default; writes both files
 * with `--fix`. Looks at every release, or only at LTS ones with `--lts`.
 * Stays in the same major, unless `--allow-major` allows a newer one.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const RELEASES_URL = 'https://nodejs.org/dist/index.json';

/**
 * A release, as nodejs.org lists it.
 */
export interface NodeRelease {
  /**
   * The codename of the LTS line, or `false` when the release is not LTS.
   */
  readonly lts: string | false;
  /**
   * The version, such as `v26.15.0`.
   */
  readonly version: string;
}

/**
 * The versions that the project declares.
 */
export interface NodeVersions {
  /**
   * The range of `engines.node`, such as `>=26`.
   */
  readonly engines: string | undefined;
  /**
   * The content of `.nvmrc`, such as `26.15.0`.
   */
  readonly nvmrc: string;
}

/**
 * What the project should declare, and the newer major, if there is one.
 */
export interface NodeVersionPlan {
  readonly expected: { readonly engines: string; readonly nvmrc: string };
  readonly newerMajor: number | undefined;
}

/**
 * Which releases to accept.
 */
export interface PlanOptions {
  /**
   * Whether to move to the newest major.
   */
  readonly allowMajor: boolean;
  /**
   * Whether to accept only LTS releases.
   */
  readonly lts: boolean;
}

/**
 * Reads the major of an exact version.
 *
 * @param version - A version, such as `26.15.0` or `v26.15.0`.
 * @returns The major, or `undefined` for an alias, a range or a prerelease.
 */
function parseMajor(version: string): number | undefined {
  const major = /^v?(\d+)\.\d+\.\d+$/.exec(version)?.[1];
  return major === undefined ? undefined : Number(major);
}

/**
 * Finds the versions that the project should declare.
 *
 * @param nvmrc - The current version of `.nvmrc`.
 * @param releases - The releases of Node.js, in any order.
 * @param options - Which releases to accept.
 * @returns The expected versions, and the newer major.
 */
export function planNodeVersion(
  nvmrc: string,
  releases: readonly NodeRelease[],
  options: PlanOptions,
): NodeVersionPlan {
  const current = parseMajor(nvmrc);
  if (current === undefined) {
    throw new Error(
      `.nvmrc must hold an exact version, such as 26.15.0, not "${nvmrc}".`,
    );
  }

  const versions = releases
    .filter((release) => !options.lts || release.lts !== false)
    .map((release) => release.version.replace(/^v/, ''))
    .filter((version) => (parseMajor(version) ?? 0) >= current)
    .toSorted((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const newest = parseMajor(versions.at(-1) ?? '') ?? current;
  const target = options.allowMajor ? newest : current;
  const latest = versions.findLast((version) => parseMajor(version) === target);
  if (latest === undefined) {
    throw new Error(
      `Node.js ${target} has no ${options.lts ? 'LTS ' : ''}release.`,
    );
  }

  return {
    expected: { engines: `>=${target}`, nvmrc: latest },
    newerMajor: newest > target ? newest : undefined,
  };
}

/**
 * Reads the versions that a project declares.
 *
 * @param root - The folder that holds `.nvmrc` and `package.json`.
 * @returns The declared versions.
 */
export function readNodeVersions(root: string): NodeVersions {
  // The project writes this file, and npm defines the types of its fields.
  const manifest = JSON.parse(
    readFileSync(path.join(root, 'package.json'), 'utf8'),
  ) as { engines?: { node?: string } };
  return {
    engines: manifest.engines?.node,
    nvmrc: readFileSync(path.join(root, '.nvmrc'), 'utf8').trim(),
  };
}

/**
 * Writes the versions of a project, and keeps the rest of `package.json`.
 *
 * @param root - The folder that holds `.nvmrc` and `package.json`.
 * @param versions - The versions to write.
 */
export function writeNodeVersions(
  root: string,
  versions: NodeVersionPlan['expected'],
): void {
  const file = path.join(root, 'package.json');
  // The project writes this file, and npm defines the types of its fields.
  const manifest = JSON.parse(readFileSync(file, 'utf8')) as {
    engines?: Record<string, string>;
  };
  manifest.engines = { ...manifest.engines, node: versions.engines };
  writeFileSync(file, `${JSON.stringify(manifest, undefined, 2)}\n`);
  writeFileSync(path.join(root, '.nvmrc'), `${versions.nvmrc}\n`);
}

/**
 * Says whether a value is a release.
 *
 * @param value - Any value.
 * @returns Whether it has the fields of a release.
 */
function isRelease(value: unknown): value is NodeRelease {
  return (
    typeof value === 'object' &&
    value !== null &&
    'version' in value &&
    typeof value.version === 'string' &&
    'lts' in value &&
    (value.lts === false || typeof value.lts === 'string')
  );
}

/**
 * Checks the list of releases that nodejs.org sends.
 *
 * @param data - The content of the answer.
 * @returns The same list, when every release is valid.
 */
export function parseReleases(data: unknown): NodeRelease[] {
  if (Array.isArray(data) && data.length > 0 && data.every(isRelease)) {
    return data;
  }
  throw new Error(`${RELEASES_URL} did not send a list of releases.`);
}

/**
 * Downloads the list of releases.
 *
 * @returns Every release, prereleases included, newest first.
 */
async function fetchReleases(): Promise<NodeRelease[]> {
  const response = await fetch(RELEASES_URL, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`${RELEASES_URL} answered ${response.status}.`);
  }
  return parseReleases(await response.json());
}

/**
 * Where a run works, and what it uses.
 */
export interface RunOptions {
  /**
   * The arguments of the command line.
   */
  readonly args: readonly string[];
  /**
   * Gives the list of releases. Tests use a fixed one.
   */
  readonly loadReleases: () => Promise<readonly NodeRelease[]>;
  /**
   * The folder that holds `.nvmrc` and `package.json`.
   */
  readonly root: string;
}

/**
 * Checks the versions, or updates them with `--fix`, and prints the result.
 *
 * @param options - Where to work, and what to use.
 * @returns The exit code: 1 when a version is outdated, and stays so.
 */
export async function run(options: RunOptions): Promise<number> {
  const { args, loadReleases, root } = options;
  const { values } = parseArgs({
    args: [...args],
    options: {
      'allow-major': { default: false, type: 'boolean' },
      fix: { default: false, type: 'boolean' },
      lts: { default: false, type: 'boolean' },
    },
  });
  const current = readNodeVersions(root);
  const releases = await loadReleases();
  const { expected, newerMajor } = planNodeVersion(current.nvmrc, releases, {
    allowMajor: values['allow-major'],
    lts: values.lts,
  });

  const changes = [
    current.nvmrc !== expected.nvmrc &&
      `.nvmrc: ${current.nvmrc} -> ${expected.nvmrc}`,
    current.engines !== expected.engines &&
      `engines.node: ${current.engines ?? 'missing'} -> ${expected.engines}`,
  ].filter((change) => change !== false);

  let exitCode = 0;
  if (changes.length === 0) {
    console.log(`Node.js ${expected.nvmrc} is up to date.`);
  } else if (values.fix) {
    writeNodeVersions(root, expected);
    console.log(`Updated:\n  ${changes.join('\n  ')}`);
  } else {
    console.error(`Outdated:\n  ${changes.join('\n  ')}`);
    console.error('Run this script again with --fix to update.');
    exitCode = 1;
  }

  if (newerMajor === undefined) return exitCode;
  const isLts = releases.some(
    (release) =>
      release.lts !== false && parseMajor(release.version) === newerMajor,
  );
  console.warn(
    `Node.js ${newerMajor} is available${isLts ? ' (LTS)' : ', but it is not LTS yet'}. A new major can break things: read its release notes, then run this script again with --fix --allow-major.`,
  );
  return exitCode;
}

if (import.meta.main) {
  try {
    process.exitCode = await run({
      args: process.argv.slice(2),
      loadReleases: fetchReleases,
      root: process.cwd(),
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
