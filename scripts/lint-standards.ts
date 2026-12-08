/**
 * @file Checks the standards and the skills against ADR 0006: the frontmatter,
 * the sections, the requirement IDs, and the links between skills and
 * standards. Run it with `pnpm lint:standards`.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import { parse as parseYaml } from 'yaml';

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
  Path relative to the repository root, with forward slashes.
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
A standard and the facts that other checks use.
*/
interface Standard {
  id: string;
  prefix: string | undefined;
  skills: string[];
  requirementIds: Set<string>;
  source: MarkdownFile;
}

/**
A skill and the facts that other checks use.
*/
interface Skill {
  name: string;
  standard: string | undefined;
  source: MarkdownFile;
}

const STANDARDS_DIR = 'standards';
const SKILLS_DIR = 'skills';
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
const MAX_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 1024;

/**
 * Reads a Markdown file and parses its YAML frontmatter.
 * @param root The repository root.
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
    const data: unknown = parseYaml(lines.slice(1, end).join('\n'));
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
 * @param root The repository root.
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
    skills: [],
    requirementIds: new Set(),
    source,
  };

  if (!KEBAB_CASE.test(id)) report(1, 'The file name must be kebab-case.');
  if (source.data !== undefined) {
    if (data.id !== id) report(1, `"id" must be "${id}", the file name.`);
    for (const key of ['title', 'summary']) {
      if (!isText(data[key])) report(1, `"${key}" must be a non-empty string.`);
    }
    if (typeof data.prefix === 'string' && PREFIX.test(data.prefix)) {
      standard.prefix = data.prefix;
    } else {
      report(1, '"prefix" must be 2 to 10 capital letters or digits.');
    }
    if (!isKebabList(data.labels)) {
      report(1, '"labels" must be a list of kebab-case names.');
    }
    if (isKebabList(data.skills)) {
      standard.skills = data.skills;
    } else {
      report(1, '"skills" must be a list of skill names.');
    }
    if (typeof data.status !== 'string' || !STATUSES.has(data.status)) {
      report(1, '"status" must be draft, adopted or deprecated.');
    }
  }

  const lines = proseLines(source);
  const heading = lines.find(([, text]) => text.startsWith('# '));
  if (heading === undefined) {
    report(source.bodyStart + 1, 'Missing the "#" heading.');
  } else if (isText(data.title) && heading[1].slice(2).trim() !== data.title) {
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
 * Checks one skill: Agent Skills frontmatter, sections and reference files.
 * @param root The repository root.
 * @param source The SKILL.md file.
 * @param problems The list that collects the problems.
 * @returns The skill, for the cross-checks.
 */
function checkSkill(
  root: string,
  source: MarkdownFile,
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
    data.metadata !== null && typeof data.metadata === 'object'
      ? (data.metadata as Record<string, unknown>)
      : {};
  const skill: Skill = { name, standard: undefined, source };

  if (!KEBAB_CASE.test(name) || name.length > MAX_NAME_LENGTH) {
    report(
      1,
      `The folder name must be kebab-case, at most ${MAX_NAME_LENGTH} characters.`,
    );
  }
  if (source.data !== undefined) {
    if (data.name !== name)
      report(1, `"name" must be "${name}", the folder name.`);
    if (isText(data.description)) {
      if (!data.description.includes('Use when')) {
        report(1, '"description" must say "Use when …" to name its triggers.');
      }
      if (data.description.length > MAX_DESCRIPTION_LENGTH) {
        report(
          1,
          `"description" must be at most ${MAX_DESCRIPTION_LENGTH} characters.`,
        );
      }
    } else {
      report(1, '"description" must be a non-empty string.');
    }
    if (data.license !== 'MIT') report(1, '"license" must be "MIT".');
    if (metadata.author !== 'famiglio') {
      report(1, '"metadata.author" must be "famiglio".');
    }
    if (
      typeof metadata.standard === 'string' &&
      KEBAB_CASE.test(metadata.standard)
    ) {
      skill.standard = metadata.standard;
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
          message: `${cited} does not exist in standards/${owner.id}.md.`,
        });
      }
    }
  }
}

/**
 * Lists the standard files: every Markdown file in `standards/` but the index.
 * @param root The repository root.
 * @returns The paths, relative to the root.
 */
function listStandards(root: string): string[] {
  const directory = path.join(root, STANDARDS_DIR);
  return existsSync(directory)
    ? readdirSync(directory)
        .filter((entry) => entry.endsWith('.md') && entry !== 'README.md')
        .toSorted((a, b) => a.localeCompare(b))
        .map((entry) => `${STANDARDS_DIR}/${entry}`)
    : [];
}

/**
 * Lists the skill files: `skills/<name>/SKILL.md`.
 * @param root The repository root.
 * @param problems The list that collects the problems.
 * @returns The paths, relative to the root.
 */
function listSkills(root: string, problems: Problem[]): string[] {
  const directory = path.join(root, SKILLS_DIR);
  if (!existsSync(directory)) return [];
  const files: string[] = [];
  const entries = readdirSync(directory).toSorted((a, b) => a.localeCompare(b));
  for (const entry of entries) {
    if (!statSync(path.join(directory, entry)).isDirectory()) continue;
    const file = `${SKILLS_DIR}/${entry}/SKILL.md`;
    if (existsSync(path.join(root, file))) files.push(file);
    else
      problems.push({
        file: `${SKILLS_DIR}/${entry}`,
        line: 1,
        message: 'Missing SKILL.md.',
      });
  }
  return files;
}

/**
 * Checks the standards and the skills of a repository.
 * @param root The repository root.
 * @returns The problems found, sorted by file and line.
 */
export function lintStandards(root: string): Problem[] {
  const problems: Problem[] = [];
  const standards = new Map<string, Standard>();
  const byPrefix = new Map<string, Standard>();
  for (const file of listStandards(root)) {
    const standard = checkStandard(
      readMarkdown(root, file, problems),
      problems,
    );
    standards.set(standard.id, standard);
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

  const skills = new Map<string, Skill>();
  for (const file of listSkills(root, problems)) {
    const skill = checkSkill(
      root,
      readMarkdown(root, file, problems),
      problems,
    );
    skills.set(skill.name, skill);
  }

  for (const skill of skills.values()) {
    if (skill.standard === undefined) continue;
    const standard = standards.get(skill.standard);
    if (standard === undefined) {
      problems.push({
        file: skill.source.file,
        line: 1,
        message: `The standard "${skill.standard}" does not exist.`,
      });
    } else if (!standard.skills.includes(skill.name)) {
      problems.push({
        file: standard.source.file,
        line: 1,
        message: `"skills" must list "${skill.name}", which names this standard.`,
      });
    }
  }
  for (const standard of standards.values()) {
    for (const name of standard.skills) {
      const skill = skills.get(name);
      if (skill === undefined) {
        problems.push({
          file: standard.source.file,
          line: 1,
          message: `The skill "${name}" does not exist.`,
        });
      } else if (
        skill.standard !== undefined &&
        skill.standard !== standard.id
      ) {
        problems.push({
          file: standard.source.file,
          line: 1,
          message: `The skill "${name}" names the standard "${skill.standard}".`,
        });
      }
    }
  }

  const sources = [
    ...standards.values().map((standard) => standard.source),
    ...skills.values().map((skill) => skill.source),
  ];
  for (const source of sources) {
    checkCitedIds(source, byPrefix, problems);
    checkRelativeLinks(root, source, problems);
  }

  return problems.toSorted(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line,
  );
}

if (import.meta.main) {
  const root = path.resolve(process.argv[2] ?? '.');
  const problems = lintStandards(root);
  for (const problem of problems) {
    console.error(`${problem.file}:${problem.line} ${problem.message}`);
  }
  const standards = listStandards(root).length;
  const skills = listSkills(root, []).length;
  if (problems.length > 0) {
    console.error(
      `\n${problems.length} problem(s) in ${standards} standard(s) and ${skills} skill(s).`,
    );
    process.exitCode = 1;
  } else {
    console.log(
      `Checked ${standards} standard(s) and ${skills} skill(s): no problems.`,
    );
  }
}
