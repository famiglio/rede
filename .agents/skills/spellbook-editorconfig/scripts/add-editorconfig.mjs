#!/usr/bin/env node
/**
 * @file Adds the `.editorconfig` of `@famiglio/editorconfig` to the current
 * folder.
 *
 * Run it from the project root, after installing the package:
 *
 *   node path/to/add-editorconfig.mjs           # copy, or merge into an existing file
 *   node path/to/add-editorconfig.mjs --force   # replace an existing file
 *
 * A merge keeps every line of the existing file. It adds the sections that
 * are missing at the end, and the missing properties at the end of their
 * section. Properties that the file already sets keep their values.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const target = path.resolve('.editorconfig');
const force = process.argv.includes('--force');

// Resolve the package from the project, not from the folder of this script.
const projectRequire = createRequire(path.resolve('package.json'));

let source;
try {
  source = readFileSync(
    projectRequire.resolve('@famiglio/editorconfig/.editorconfig'),
    'utf8',
  );
} catch (error) {
  console.error(
    'Cannot find @famiglio/editorconfig from this folder. Run the script ' +
      'from the project root, after installing the package:\n' +
      '  pnpm add -D @famiglio/editorconfig',
  );
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

if (force || !existsSync(target)) {
  writeFileSync(target, source);
  console.log(`Wrote ${target}.`);
  process.exit(0);
}

/**
 * Splits an EditorConfig file into its preamble and its sections.
 *
 * @param {string} text - Content of the file.
 * @returns {{ name: string, lines: string[], keys: Set<string> }[]} The
 *   sections, the first one named '' for the lines before any section.
 */
function parse(text) {
  const sections = [{ name: '', lines: [], keys: new Set() }];
  for (const line of text.replaceAll('\r\n', '\n').split('\n')) {
    const header = /^\s*\[(.+)\]\s*$/.exec(line);
    if (header?.[1]) {
      sections.push({ name: header[1].trim(), lines: [line], keys: new Set() });
      continue;
    }
    const section = sections.at(-1);
    section?.lines.push(line);
    const property = /^\s*([^#;=\s][^=]*?)\s*=/.exec(line);
    if (property?.[1]) section?.keys.add(property[1].trim().toLowerCase());
  }
  return sections;
}

const existing = parse(readFileSync(target, 'utf8'));
const wanted = parse(source);
let added = 0;

for (const section of wanted) {
  const match = existing.find((item) => item.name === section.name);
  const properties = section.lines.filter((line) => {
    const property = /^\s*([^#;=\s][^=]*?)\s*=/.exec(line);
    return property?.[1] && !match?.keys.has(property[1].trim().toLowerCase());
  });
  if (properties.length === 0) continue;
  if (match) {
    // Insert before the blank lines that end the section.
    let end = match.lines.length;
    while (end > 0 && match.lines[end - 1]?.trim() === '') end -= 1;
    match.lines.splice(end, 0, ...properties);
  } else {
    existing.push({
      name: section.name,
      lines: ['', `[${section.name}]`, ...properties],
      keys: new Set(),
    });
  }
  added += properties.length;
}

const merged = `${existing
  .flatMap((section) => section.lines)
  .join('\n')
  .replaceAll(/\n{3,}/g, '\n\n')
  .trimEnd()}\n`;
writeFileSync(target, merged);
console.log(
  added === 0
    ? `${target} already has every property: nothing to add.`
    : `Merged ${added} properties into ${target}. Check them with git diff.`,
);
