/**
 * @file Checks the standards against the documentation standard (DOC-2 to
 * DOC-4, DOC-10): the frontmatter, the heading, the sections, the requirement
 * IDs and prefixes, the cited IDs and the relative links. Self-contained, so
 * the check-standards skill can ship it alone.
 *
 * Usage, from the project root: `node lint-standards.ts [directory]`, where
 * the directory holds the standards (default `standards`). It needs Node.js
 * 24.2 or later and the `yaml` package.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
A problem found in a file, reported as `file:line message`.
*/
export interface Problem {
  file: string;
  line: number;
  message: string;
}

/**
The parts of a Markdown file that the checks need.
*/
interface MarkdownFile {
  /**
  Path relative to the root, with forward slashes.
  */
  file: string;
  /**
  The parsed frontmatter, or undefined when it is missing or invalid.
  */
  data: Record<string, unknown> | undefined;
  /**
  Each line of the file, without its line break.
  */
  lines: string[];
  /**
  Index of the first line after the frontmatter.
  */
  bodyStart: number;
}

/**
A standard and the facts that the cross-checks use.
*/
interface Standard {
  id: string;
  prefix: string | undefined;
  requirementIds: Set<string>;
  source: MarkdownFile;
}

const STATUSES = new Set(['draft', 'adopted', 'deprecated']);
const SECTIONS = [
  'Decision',
  'Why',
  'Requirements',
  'Adopt it',
  'Examples',
  'Exceptions',
  'Related',
];
const REQUIRED_SECTIONS = new Set([
  'Decision',
  'Why',
  'Requirements',
  'Adopt it',
]);
const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PREFIX = /^[A-Z][A-Z0-9]{1,9}$/;
const REQUIREMENT =
  /^- \*\*([A-Z][A-Z0-9]*)-(\d+)\*\* \((must|must not|should|should not|may)\) \S/;
const CITED_ID = /\b([A-Z][A-Z0-9]{1,9})-(\d+)\b/g;
const RELATIVE_LINK = /\]\((?!https?:|mailto:|#)([^)\s]+)\)/g;

/**
 * Loads the `yaml` package from the script's folder or, when the skill is
 * installed outside the project, from the project in the current folder.
 * @returns The `parse` function of the yaml package, which reads a YAML
 * string into a value.
 */
async function loadYamlParser(): Promise<(text: string) => unknown> {
  for (const base of [import.meta.filename, path.join(process.cwd(), 'x')]) {
    try {
      const resolved = createRequire(base).resolve('yaml');
      const yaml = (await import(pathToFileURL(resolved).href)) as {
        parse: (text: string) => unknown;
      };
      return yaml.parse;
    } catch {
      // Try the next folder.
    }
  }
  throw new Error(
    'lint-standards needs the yaml package. Install it with: pnpm add -D yaml',
  );
}

const parseYaml = await loadYamlParser();

/**
 * Reads a Markdown file and parses its YAML frontmatter.
 * @param root The root that file paths are relative to.
 * @param file The path of the file, relative to the root.
 * @param problems The list that collects the problems.
 * @returns The parsed file.
 */
function readMarkdown(
  root: string,
  file: string,
  problems: Problem[],
): MarkdownFile {
  const lines = readFileSync(path.join(root, file), 'utf8').split('\n');
  if (lines[0] !== '---') {
    problems.push({ file, line: 1, message: 'Missing YAML frontmatter.' });
    return { file, data: undefined, lines, bodyStart: 0 };
  }
  const end = lines.indexOf('---', 1);
  if (end === -1) {
    problems.push({ file, line: 1, message: 'The frontmatter is not closed.' });
    return { file, data: undefined, lines, bodyStart: 0 };
  }
  try {
    const data = parseYaml(lines.slice(1, end).join('\n'));
    if (data === null || typeof data !== 'object' || Array.isArray(data)) {
      problems.push({
        file,
        line: 1,
        message: 'The frontmatter is not a mapping.',
      });
      return { file, data: undefined, lines, bodyStart: end + 1 };
    }
    return {
      file,
      data: data as Record<string, unknown>,
      lines,
      bodyStart: end + 1,
    };
  } catch (error) {
    problems.push({
      file,
      line: 1,
      message: `Invalid frontmatter: ${(error as Error).message}`,
    });
    return { file, data: undefined, lines, bodyStart: end + 1 };
  }
}

/**
 * Lists the lines of the body that are not inside a fenced code block.
 * @param source The Markdown file.
 * @returns The line index and text of each line outside code blocks.
 */
function proseLines(source: MarkdownFile): [number, string][] {
  const result: [number, string][] = [];
  let fence: string | undefined;
  for (let index = source.bodyStart; index < source.lines.length; index += 1) {
    const text = source.lines[index] ?? '';
    const marker = /^\s*(`{3,}|~{3,})/.exec(text)?.[1];
    if (marker !== undefined) {
      if (fence === undefined) fence = marker;
      else if (marker.startsWith(fence)) fence = undefined;
      continue;
    }
    if (fence === undefined) result.push([index, text]);
  }
  return result;
}

/**
 * Checks that a value is a non-empty string.
 * @param value The value to check.
 * @returns Whether the value is a non-empty string.
 */
function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * Checks that a value is a list of kebab-case strings.
 * @param value The value to check.
 * @returns Whether the value is such a list.
 */
function isKebabList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === 'string' && KEBAB_CASE.test(item))
  );
}

/**
 * Checks that every relative link in a file points to an existing file.
 * @param root The root that file paths are relative to.
 * @param source The Markdown file.
 * @param problems The list that collects the problems.
 */
function checkRelativeLinks(
  root: string,
  source: MarkdownFile,
  problems: Problem[],
): void {
  const directory = path.dirname(path.join(root, source.file));
  for (const [index, text] of proseLines(source)) {
    for (const match of text.matchAll(RELATIVE_LINK)) {
      const target = (match[1] ?? '').split('#', 1)[0] ?? '';
      if (target !== '' && !existsSync(path.join(directory, target))) {
        problems.push({
          file: source.file,
          line: index + 1,
          message: `Broken link: ${target}`,
        });
      }
    }
  }
}

/**
 * Checks one standard: frontmatter, heading, sections and requirements.
 * @param source The standard file.
 * @param problems The list that collects the problems.
 * @returns The standard, for the cross-checks.
 */
function checkStandard(source: MarkdownFile, problems: Problem[]): Standard {
  const { file } = source;
  const report = (line: number, message: string): void => {
    problems.push({ file, line, message });
  };
  const id = path.basename(file, '.md');
  const data = source.data ?? {};
  const standard: Standard = {
    id,
    prefix: undefined,
    requirementIds: new Set(),
    source,
  };

  if (!KEBAB_CASE.test(id)) report(1, 'The file name must be kebab-case.');
  if (source.data !== undefined) {
    if (data['id'] !== id) report(1, `"id" must be "${id}", the file name.`);
    for (const key of ['title', 'summary']) {
      if (!isText(data[key])) report(1, `"${key}" must be a non-empty string.`);
    }
    if (typeof data['prefix'] === 'string' && PREFIX.test(data['prefix'])) {
      standard.prefix = data['prefix'];
    } else {
      report(1, '"prefix" must be 2 to 10 capital letters or digits.');
    }
    if (!isKebabList(data['labels'])) {
      report(1, '"labels" must be a list of kebab-case names.');
    }
    if (!isKebabList(data['skills'])) {
      report(1, '"skills" must be a list of skill names.');
    }
    if (typeof data['status'] !== 'string' || !STATUSES.has(data['status'])) {
      report(1, '"status" must be draft, adopted or deprecated.');
    }
  }

  const lines = proseLines(source);
  const heading = lines.find(([, text]) => text.startsWith('# '));
  if (heading === undefined) {
    report(source.bodyStart + 1, 'Missing the "#" heading.');
  } else if (
    isText(data['title']) &&
    heading[1].slice(2).trim() !== data['title']
  ) {
    report(heading[0] + 1, 'The "#" heading must match "title".');
  }

  const found: string[] = [];
  let section: string | undefined;
  for (const [index, text] of lines) {
    if (text.startsWith('## ')) {
      section = text.slice(3).trim();
      if (!SECTIONS.includes(section)) {
        report(index + 1, `Unknown section "${section}".`);
      } else if (found.includes(section)) {
        report(index + 1, `Duplicate section "${section}".`);
      } else {
        const previous = found.at(-1);
        if (
          previous !== undefined &&
          SECTIONS.indexOf(section) < SECTIONS.indexOf(previous)
        ) {
          report(index + 1, `"${section}" must come before "${previous}".`);
        }
        found.push(section);
      }
      continue;
    }
    if (section !== 'Requirements' || !text.startsWith('- ')) continue;
    const match = REQUIREMENT.exec(text);
    if (match === null) {
      report(
        index + 1,
        'A requirement must read "- **PREFIX-N** (must|must not|should|should not|may) text".',
      );
      continue;
    }
    const requirementId = `${match[1]}-${match[2]}`;
    if (standard.prefix !== undefined && match[1] !== standard.prefix) {
      report(
        index + 1,
        `${requirementId} must use the prefix ${standard.prefix}.`,
      );
    }
    if (standard.requirementIds.has(requirementId)) {
      report(index + 1, `Duplicate requirement ID ${requirementId}.`);
    }
    standard.requirementIds.add(requirementId);
  }
  for (const name of REQUIRED_SECTIONS) {
    if (!found.includes(name)) report(1, `Missing the "## ${name}" section.`);
  }
  if (found.includes('Requirements') && standard.requirementIds.size === 0) {
    report(1, 'The "## Requirements" section has no requirements.');
  }
  return standard;
}

/**
 * Checks that every cited requirement ID with a known prefix exists.
 * @param source The file to check.
 * @param byPrefix The standards, by requirement prefix.
 * @param problems The list that collects the problems.
 */
function checkCitedIds(
  source: MarkdownFile,
  byPrefix: Map<string, Standard>,
  problems: Problem[],
): void {
  for (const [index, text] of proseLines(source)) {
    for (const match of text.matchAll(CITED_ID)) {
      const owner = byPrefix.get(match[1] ?? '');
      const cited = match[0];
      if (owner !== undefined && !owner.requirementIds.has(cited)) {
        problems.push({
          file: source.file,
          line: index + 1,
          message: `${cited} does not exist in ${owner.source.file}.`,
        });
      }
    }
  }
}

/**
 * Lists the standard files: every Markdown file in the directory but the
 * index, `README.md`.
 * @param root The root that file paths are relative to.
 * @param directory The directory of the standards, relative to the root.
 * @returns The paths, relative to the root.
 */
export function listStandards(root: string, directory: string): string[] {
  const absolute = path.join(root, directory);
  if (!existsSync(absolute)) {
    if (directory !== 'standards') {
      throw new Error(`The standards directory does not exist: ${directory}`);
    }
    return [];
  }
  return readdirSync(absolute)
    .filter((entry) => entry.endsWith('.md') && entry !== 'README.md')
    .toSorted((a, b) => a.localeCompare(b))
    .map((entry) => path.posix.join(directory, entry));
}

/**
 * Checks the standards in a directory.
 * @param root The root that file paths are relative to.
 * @param directory The directory of the standards, relative to the root.
 * @returns The problems found, sorted by file and line.
 */
export function lintStandards(
  root: string,
  directory = 'standards',
): Problem[] {
  const problems: Problem[] = [];
  const standards: Standard[] = [];
  const byPrefix = new Map<string, Standard>();
  for (const file of listStandards(root, directory)) {
    const standard = checkStandard(
      readMarkdown(root, file, problems),
      problems,
    );
    standards.push(standard);
    if (standard.prefix === undefined) continue;
    const other = byPrefix.get(standard.prefix);
    if (other === undefined) byPrefix.set(standard.prefix, standard);
    else {
      problems.push({
        file,
        line: 1,
        message: `The prefix ${standard.prefix} is already used by ${other.source.file}.`,
      });
    }
  }

  for (const standard of standards) {
    checkCitedIds(standard.source, byPrefix, problems);
    checkRelativeLinks(root, standard.source, problems);
  }

  return problems.toSorted(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line,
  );
}

/**
 * Runs the check from the command line, and prints the problems.
 * @param args The command-line arguments: the directory of the standards.
 */
export function main(args: string[] = process.argv.slice(2)): void {
  const directory = args[0] ?? 'standards';
  const root = process.cwd();
  const problems = lintStandards(root, directory);
  for (const problem of problems) {
    console.error(`${problem.file}:${problem.line} ${problem.message}`);
  }
  const count = listStandards(root, directory).length;
  if (problems.length > 0) {
    console.error(`\n${problems.length} problem(s) in ${count} standard(s).`);
    process.exitCode = 1;
  } else {
    console.log(`Checked ${count} standard(s): no problems.`);
  }
}

if (import.meta.main) main();
