#!/usr/bin/env node
/**
 * @file Adds the `.vscode/settings.json` and `.vscode/extensions.json` of
 * `@famiglio/vscode-config` to the current folder.
 *
 * Run it from the project root, after installing the package:
 *
 *   node path/to/add-vscode-config.mjs           # copy the missing files
 *   node path/to/add-vscode-config.mjs --force   # replace existing files
 *
 * An existing file is kept: the script lists the settings and the
 * recommendations that it lacks, so they can be added by hand without
 * losing the comments of the file.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const force = process.argv.includes('--force');

// Resolve the package from the project, not from the folder of this script.
const projectRequire = createRequire(path.resolve('package.json'));

/**
 * Parses a JSONC text: JSON with comments and trailing commas.
 *
 * @param {string} text - Content of a `.vscode` file.
 * @returns {unknown} The value of the file, without its comments.
 */
function parseJsonc(text) {
  let output = '';
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"') {
      // Copy a string, with its escapes, as it is.
      let end = index + 1;
      while (end < text.length && text[end] !== '"') {
        end += text[end] === '\\' ? 2 : 1;
      }
      output += text.slice(index, end + 1);
      index = end + 1;
    } else if (char === '/' && next === '/') {
      while (index < text.length && text[index] !== '\n') index += 1;
    } else if (char === '/' && next === '*') {
      const end = text.indexOf('*/', index + 2);
      index = end === -1 ? text.length : end + 2;
    } else {
      output += char;
      index += 1;
    }
  }
  return JSON.parse(output.replaceAll(/,(\s*[}\]])/g, '$1'));
}

/**
 * Reads a file of the package.
 *
 * @param {string} name - The file name, such as `settings.json`.
 * @returns {string} The content of the file. Exits the process when the
 *   package is not installed.
 */
function readPackageFile(name) {
  let file;
  try {
    file = projectRequire.resolve(`@famiglio/vscode-config/${name}`);
  } catch (error) {
    console.error(
      'Cannot find @famiglio/vscode-config from this folder. Run the script ' +
        'from the project root, after installing the package:\n' +
        '  pnpm add -D @famiglio/vscode-config',
    );
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
  return readFileSync(file, 'utf8');
}

const sources = new Map(
  ['settings.json', 'extensions.json'].map((name) => [
    name,
    readPackageFile(name),
  ]),
);
mkdirSync('.vscode', { recursive: true });

for (const [name, source] of sources) {
  const target = path.resolve('.vscode', name);

  if (force || !existsSync(target)) {
    writeFileSync(target, source);
    console.log(`Wrote ${target}.`);
    continue;
  }

  const wanted = /** @type {Record<string, unknown>} */ (parseJsonc(source));
  const current = /** @type {Record<string, unknown>} */ (
    parseJsonc(readFileSync(target, 'utf8'))
  );
  let missing;
  if (name === 'settings.json') {
    const keys = new Set(Object.keys(current));
    missing = Object.keys(wanted).filter((key) => !keys.has(key));
  } else {
    const ids = new Set(
      /** @type {string[]} */ (current['recommendations'] ?? []).map((id) =>
        id.toLowerCase(),
      ),
    );
    missing = /** @type {string[]} */ (wanted['recommendations'] ?? []).filter(
      (id) => !ids.has(id.toLowerCase()),
    );
  }

  if (missing.length === 0) {
    console.log(`${target} already has everything: nothing to add.`);
  } else {
    console.log(`${target} exists. It lacks:`);
    for (const item of missing) console.log(`  ${item}`);
  }
}
