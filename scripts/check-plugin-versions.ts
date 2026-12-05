/**
 * @file Checks that package.json and the three plugin manifests have the same
 * version. commitizen writes them all at release time; this catches a manual
 * edit of one file.
 */

import { readFileSync } from 'node:fs';

const files = [
  'package.json',
  'plugin.json',
  '.claude-plugin/plugin.json',
  '.antigravity-plugin/plugin.json',
];

const versions = files.map((file) => {
  const data = JSON.parse(readFileSync(file, 'utf8')) as { version?: unknown };
  return { file, version: String(data.version) };
});
const expected = versions[0]?.version;
const different = versions.filter(({ version }) => version !== expected);

for (const { file, version } of different) {
  console.error(
    `${file}: version ${version} differs from package.json (${expected}). Run pnpm release:version, or fix it by hand.`,
  );
}
if (different.length > 0) process.exitCode = 1;
