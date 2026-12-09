/**
 * @file Checks the skills against the documentation standard (DOC-5, DOC-10,
 * DOC-12, DOC-13, and the parts of DOC-14 and DOC-15 a script can see): the
 * Agent Skills frontmatter, the sections, the linked references, the link
 * between each skill and its standard, the requirement block copied from
 * the standard (ADR 0007), the cited requirement IDs and the relative links.
 * It reads the standards only for their id, prefix, skills and
 * requirements: check-standards checks the rest. Self-contained, with
 * sync-skills.ts next to it, so the check-skills skill can ship them alone.
 *
 * Usage, from the project root:
 * `node lint-skills.ts [--skills skills] [--standards standards] [--license MIT] [--author name]`.
 * `--license` and `--author` are checked only when given. It needs Node.js
 * 24.2 or later and the `yaml` package.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/**
A problem found in a file, reported as `file:line message`.
*/
export interface Problem {
  /**
  Path relative to the repository root.
  */
  file: string;
  /**
  One-based line number in the reported file.
  */
  line: number;
  /**
  Human-readable problem description.
  */
  message: string;
}

/**
Where the skills and standards are, and the values every skill must have.
*/
export interface Options {
  /**
  The directory of the skills, relative to the root. Default `skills`.
  */
  skills?: string;
  /**
  The directory of the standards, relative to the root. Default `standards`.
  */
  standards?: string;
  /**
  The `license` that every skill must declare, if any.
  */
  license?: string;
  /**
  The `metadata.author` that every skill must declare, if any.
  */
  author?: string;
}

/**
The parts of a Markdown file that the checks need.
*/
export interface MarkdownFile {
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
The facts of a standard that the skill checks use.
*/
export interface Standard {
  id: string;
  file: string;
  skills: string[];
  requirementIds: Set<string>;
  /**
  Each requirement on one line, with its links as plain text (ADR 0007).
  */
  requirements: string[];
}

/**
Where a requirement block is in a skill: the indexes of its two markers.
*/
export interface RequirementBlock {
  /**
  Standard identifier named by the start marker.
  */
  standard: string;
  /**
  Zero-based inclusive index of the start marker.
  */
  start: number;
  /**
  Zero-based inclusive index of the end marker.
  */
  end: number;
}

/**
A skill and the facts that the cross-checks use.
*/
interface Skill {
  name: string;
  standard: string | undefined;
  source: MarkdownFile;
}

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PREFIX = /^[A-Z][A-Z0-9]{1,9}$/;
const REQUIREMENT = /^- \*\*([A-Z][A-Z0-9]*-\d+)\*\* \(/;
const CITED_ID = /\b([A-Z][A-Z0-9]{1,9})-(\d+)\b/g;
const RELATIVE_LINK = /\]\((?!https?:|mailto:|#)([^)\s]+)\)/g;
const LINK = /\[([^\]]*)\]\([^)]*\)/g;
const BLOCK_START = /^<!-- famiglio:requirements:start ([a-z0-9-]+) -->$/;
const BLOCK_END = '<!-- famiglio:requirements:end -->';
const MAX_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 1024;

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
    'lint-skills needs the yaml package. Install it with: pnpm add -D yaml',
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
export function readMarkdown(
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
export function proseLines(source: MarkdownFile): [number, string][] {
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
 * Reads the standards for the facts that the skill checks use. Problems in
 * the standards themselves are left to check-standards.
 * @param root The root that file paths are relative to.
 * @param directory The directory of the standards, relative to the root.
 * @returns The standards by id, and the ids by requirement prefix.
 */
export function readStandards(
  root: string,
  directory: string,
): { byId: Map<string, Standard>; byPrefix: Map<string, Standard> } {
  const byId = new Map<string, Standard>();
  const byPrefix = new Map<string, Standard>();
  const absolute = path.join(root, directory);
  if (!existsSync(absolute)) return { byId, byPrefix };
  const entries = readdirSync(absolute).filter(
    (entry) => entry.endsWith('.md') && entry !== 'README.md',
  );
  for (const entry of entries) {
    const file = path.posix.join(directory, entry);
    const source = readMarkdown(root, file, []);
    const data = source.data ?? {};
    const standard: Standard = {
      id: path.basename(entry, '.md'),
      file,
      skills: Array.isArray(data['skills'])
        ? data['skills'].filter((item) => typeof item === 'string')
        : [],
      requirementIds: new Set(),
      requirements: [],
    };
    let isInRequirements = false;
    let current: string[] | undefined;
    const finish = (): void => {
      if (current !== undefined) {
        standard.requirements.push(oneLine(current.join(' ')));
      }
      current = undefined;
    };
    for (const [, text] of proseLines(source)) {
      if (text.startsWith('## ')) {
        finish();
        isInRequirements = text.slice(3).trim() === 'Requirements';
        continue;
      }
      if (!isInRequirements) continue;
      const match = REQUIREMENT.exec(text);
      if (match?.[1] !== undefined) {
        finish();
        standard.requirementIds.add(match[1]);
        current = [text];
      } else if (current !== undefined && /^\s+\S/.test(text)) {
        current.push(text);
      } else {
        finish();
      }
    }
    finish();
    byId.set(standard.id, standard);
    if (typeof data['prefix'] === 'string' && PREFIX.test(data['prefix'])) {
      byPrefix.set(data['prefix'], standard);
    }
  }
  return { byId, byPrefix };
}

/**
 * Writes a requirement on one line, with its links as plain text.
 * @param text The requirement, maybe on several lines.
 * @returns The requirement on one line.
 */
function oneLine(text: string): string {
  return text.replaceAll(LINK, '$1').replaceAll(/\s+/g, ' ').trim();
}

/**
 * Writes the requirement block of a standard, as ADR 0007 describes it.
 * @param standard The source standard.
 * @returns The lines of the block, from the start marker to the end marker.
 */
export function requirementBlock(standard: Standard): string[] {
  return [
    `<!-- famiglio:requirements:start ${standard.id} -->`,
    `<!-- Copied from the ${standard.id} standard by \`pnpm sync:skills\`. Do not edit. -->`,
    '',
    ...standard.requirements,
    '',
    BLOCK_END,
  ];
}

/**
 * Finds the requirement block of a skill.
 * @param source The SKILL.md file.
 * @returns Where the block is, or undefined when it has none, or when its end
 * marker is missing.
 */
export function findRequirementBlock(
  source: MarkdownFile,
): RequirementBlock | undefined {
  for (const [start, text] of proseLines(source)) {
    const standard = BLOCK_START.exec(text)?.[1];
    if (standard === undefined) continue;
    const end = source.lines.indexOf(BLOCK_END, start + 1);
    return end === -1 ? undefined : { standard, start, end };
  }
  return undefined;
}

/**
 * Checks that a skill holds the requirement block of its standard, unchanged.
 * @param source The SKILL.md file.
 * @param standard The source standard.
 * @param problems The list that collects the problems.
 */
function checkRequirementBlock(
  source: MarkdownFile,
  standard: Standard,
  problems: Problem[],
): void {
  const block = findRequirementBlock(source);
  const fix = 'Run `pnpm sync:skills` (sync-skills.ts).';
  if (block === undefined) {
    problems.push({
      file: source.file,
      line: source.bodyStart + 1,
      message: `Missing the requirement block of ${standard.file}. ${fix}`,
    });
    return;
  }
  const items: string[] = [];
  const blockLines = source.lines.slice(block.start + 1, block.end);
  for (const text of blockLines) {
    if (text.startsWith('- ')) items.push(text);
    else if (/^\s+\S/.test(text) && items.length > 0) {
      items[items.length - 1] += ` ${text}`;
    }
  }
  const isSame =
    block.standard === standard.id &&
    items.length === standard.requirements.length &&
    items.every(
      (item, index) => oneLine(item) === standard.requirements[index],
    );
  if (!isSame) {
    problems.push({
      file: source.file,
      line: block.start + 1,
      message: `The requirement block differs from ${standard.file}. ${fix}`,
    });
  }
}

/**
 * Checks whether a relative link target is an intentional placeholder inside
 * one of the repository's template or example files.
 * @param file The file path, relative to the repository root.
 * @param target The relative link target without anchor.
 * @returns Whether the target is an exempted template placeholder.
 */
function isTemplatePlaceholder(file: string, target: string): boolean {
  const normalized = file.replaceAll('\\', '/');
  if (normalized.endsWith('/write-adr/assets/adr.template.md')) {
    return target.startsWith('NNNN-');
  }
  if (normalized.endsWith('/write-skills/references/template.md')) {
    return target === 'references/topic.md';
  }
  if (normalized.endsWith('/write-standards/references/template.md')) {
    return target === './another-standard.md';
  }
  if (
    normalized.endsWith('/write-standards/references/examples.md') ||
    normalized.endsWith('/write-standards/references/sections.md')
  ) {
    return target === './commit-messages.md';
  }
  return false;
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
      if (isTemplatePlaceholder(source.file, target)) continue;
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
          message: `${cited} does not exist in ${owner.file}.`,
        });
      }
    }
  }
}

/**
 * Checks one skill: Agent Skills frontmatter, sections and reference files.
 * @param root The root that file paths are relative to.
 * @param source The SKILL.md file.
 * @param options The values every skill must have.
 * @param problems The list that collects the problems.
 * @returns The skill, for the cross-checks.
 */
function checkSkill(
  root: string,
  source: MarkdownFile,
  options: Options,
  problems: Problem[],
): Skill {
  const { file } = source;
  const report = (line: number, message: string): void => {
    problems.push({ file, line, message });
  };
  const folder = path.dirname(file);
  const name = path.basename(folder);
  const data = source.data ?? {};
  const metadata =
    data['metadata'] !== null && typeof data['metadata'] === 'object'
      ? (data['metadata'] as Record<string, unknown>)
      : {};
  const skill: Skill = { name, standard: undefined, source };

  if (!KEBAB_CASE.test(name) || name.length > MAX_NAME_LENGTH) {
    report(
      1,
      `The folder name must be kebab-case, at most ${MAX_NAME_LENGTH} characters.`,
    );
  }
  if (source.data !== undefined) {
    if (data['name'] !== name)
      report(1, `"name" must be "${name}", the folder name.`);
    if (isText(data['description'])) {
      if (!data['description'].includes('Use when')) {
        report(1, '"description" must say "Use when …" to name its triggers.');
      }
      if (data['description'].length > MAX_DESCRIPTION_LENGTH) {
        report(
          1,
          `"description" must be at most ${MAX_DESCRIPTION_LENGTH} characters.`,
        );
      }
    } else {
      report(1, '"description" must be a non-empty string.');
    }
    if (options.license !== undefined && data['license'] !== options.license) {
      report(1, `"license" must be "${options.license}".`);
    }
    if (options.author !== undefined && metadata['author'] !== options.author) {
      report(1, `"metadata.author" must be "${options.author}".`);
    }
    if (
      typeof metadata['standard'] === 'string' &&
      KEBAB_CASE.test(metadata['standard'])
    ) {
      skill.standard = metadata['standard'];
    } else {
      report(1, '"metadata.standard" must name the source standard.');
    }
  }

  const lines = proseLines(source);
  if (lines.every(([, text]) => !text.startsWith('# '))) {
    report(source.bodyStart + 1, 'Missing the "#" heading.');
  }
  if (lines.every(([, text]) => text.trim() !== '## Steps')) {
    report(1, 'Missing the "## Steps" section.');
  }

  const references = path.join(root, folder, 'references');
  if (existsSync(references)) {
    if (lines.every(([, text]) => text.trim() !== '## References')) {
      report(1, 'Missing the "## References" section.');
    }
    const body = source.lines.join('\n');
    const entries = readdirSync(references).toSorted((a, b) =>
      a.localeCompare(b),
    );
    for (const entry of entries) {
      if (!body.includes(`references/${entry}`)) {
        report(1, `references/${entry} is not linked from SKILL.md.`);
      }
    }
  }
  return skill;
}

/**
 * Lists the skill files: `<directory>/<name>/SKILL.md`.
 * @param root The root that file paths are relative to.
 * @param directory The directory of the skills, relative to the root.
 * @param problems The list that collects the problems.
 * @returns The paths, relative to the root.
 */
export function listSkills(
  root: string,
  directory: string,
  problems: Problem[],
): string[] {
  const absolute = path.join(root, directory);
  if (!existsSync(absolute)) return [];
  const files: string[] = [];
  const entries = readdirSync(absolute).toSorted((a, b) => a.localeCompare(b));
  for (const entry of entries) {
    if (!statSync(path.join(absolute, entry)).isDirectory()) continue;
    const file = path.posix.join(directory, entry, 'SKILL.md');
    if (existsSync(path.join(root, file))) files.push(file);
    else
      problems.push({
        file: path.posix.join(directory, entry),
        line: 1,
        message: 'Missing SKILL.md.',
      });
  }
  return files;
}

/**
 * Checks the skills, and their links to the standards.
 * @param root The root that file paths are relative to.
 * @param options Where the skills and standards are, and the required values.
 * @returns The problems found, sorted by file and line.
 */
export function lintSkills(root: string, options: Options = {}): Problem[] {
  const skillsDirectory = options.skills ?? 'skills';
  const { byId, byPrefix } = readStandards(
    root,
    options.standards ?? 'standards',
  );
  const problems: Problem[] = [];
  const skills = new Map<string, Skill>();
  for (const file of listSkills(root, skillsDirectory, problems)) {
    const skill = checkSkill(
      root,
      readMarkdown(root, file, problems),
      options,
      problems,
    );
    skills.set(skill.name, skill);
  }

  for (const skill of skills.values()) {
    if (skill.standard === undefined) continue;
    const standard = byId.get(skill.standard);
    if (standard === undefined) {
      problems.push({
        file: skill.source.file,
        line: 1,
        message: `The standard "${skill.standard}" does not exist.`,
      });
    } else {
      if (!standard.skills.includes(skill.name)) {
        problems.push({
          file: standard.file,
          line: 1,
          message: `"skills" must list "${skill.name}", which names this standard.`,
        });
      }
      checkRequirementBlock(skill.source, standard, problems);
    }
  }
  for (const standard of byId.values()) {
    for (const name of standard.skills) {
      const skill = skills.get(name);
      if (skill === undefined) {
        problems.push({
          file: standard.file,
          line: 1,
          message: `The skill "${name}" does not exist.`,
        });
      } else if (
        skill.standard !== undefined &&
        skill.standard !== standard.id
      ) {
        problems.push({
          file: standard.file,
          line: 1,
          message: `The skill "${name}" names the standard "${skill.standard}".`,
        });
      }
    }
  }

  for (const skill of skills.values()) {
    checkCitedIds(skill.source, byPrefix, problems);
    checkRelativeLinks(root, skill.source, problems);

    const references = new Set<string>();
    for (const [, text] of proseLines(skill.source)) {
      for (const match of text.matchAll(RELATIVE_LINK)) {
        const target = (match[1] ?? '').split('#', 1)[0];
        if (!target?.endsWith('.md')) continue;
        const reference = path.posix.normalize(
          path.posix.join(path.posix.dirname(skill.source.file), target),
        );
        references.add(reference);
      }
    }
    for (const reference of references) {
      if (!existsSync(path.join(root, reference))) continue;
      const source = readMarkdown(root, reference, []);
      checkCitedIds(source, byPrefix, problems);
      checkRelativeLinks(root, source, problems);
    }
  }

  return problems.toSorted(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line,
  );
}

/**
 * Runs the check from the command line, and prints the problems.
 * @param args The command-line arguments: `--skills`, `--standards`,
 * `--license` and `--author`.
 */
export function main(args: string[] = process.argv.slice(2)): void {
  const { values } = parseArgs({
    args,
    options: {
      skills: { type: 'string', default: 'skills' },
      standards: { type: 'string', default: 'standards' },
      license: { type: 'string' },
      author: { type: 'string' },
    },
  });
  const root = process.cwd();
  const problems = lintSkills(root, values);
  for (const problem of problems) {
    console.error(`${problem.file}:${problem.line} ${problem.message}`);
  }
  const count = listSkills(root, values.skills, []).length;
  if (problems.length > 0) {
    console.error(`\n${problems.length} problem(s) in ${count} skill(s).`);
    process.exitCode = 1;
  } else {
    console.log(`Checked ${count} skill(s): no problems.`);
  }
}

if (import.meta.main) main();
