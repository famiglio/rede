/**
 * @file Tests the validate-skills script, with skills in a temporary folder.
 */

import {
  execFileSync,
  spawnSync,
  type SpawnSyncReturns,
} from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createIgnore, findSkills, validateSkill } from './validate-skills.ts';

const script = path.join(import.meta.dirname, 'validate-skills.ts');
const description =
  'Reviews a pull request for bugs. Use when the user asks to review a PR.';
const body = '# Review code\n\n1. Read the whole diff.\n';

const temporary = mkdtempSync(path.join(tmpdir(), 'validate-skills-'));
const root = path.join(realpathSync(temporary), 'project');

beforeEach(() => {
  mkdirSync(root);
});

afterEach(() => {
  rmSync(root, { recursive: true });
});

afterAll(() => {
  rmSync(temporary, { recursive: true });
});

/**
 * Writes a file, with its folders.
 *
 * @param file - The path, relative to the temporary folder.
 * @param content - The text to write. Empty by default.
 * @returns The absolute path.
 */
function write(file: string, content = ''): string {
  const target = path.join(root, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, content);
  return target;
}

/**
 * Writes a skill that is valid, except for the given parts.
 *
 * @param folder - The folder of the skill, relative to the temporary folder.
 * @param parts - What to change.
 * @param parts.fields - The frontmatter.
 * @param parts.text - The body.
 * @returns The absolute path of its `SKILL.md`.
 */
function writeSkill(
  folder: string,
  parts: { fields?: string; text?: string } = {},
): string {
  const name = path.basename(folder);
  const fields = parts.fields ?? `name: ${name}\ndescription: ${description}`;
  return write(
    `${folder}/SKILL.md`,
    `---\n${fields}\n---\n\n${parts.text ?? body}`,
  );
}

/**
 * Finds skills, with paths relative to the temporary folder.
 *
 * @param locations - Where to look.
 * @param ignore - The values of `--ignore`.
 * @param shouldUseGitignore - Whether to skip what Git ignores.
 * @returns The relative paths.
 */
function find(
  locations: string[],
  ignore: string[] = [],
  shouldUseGitignore = false,
): string[] {
  const isIgnored = createIgnore({
    ignore,
    includeGitignore: shouldUseGitignore,
    root,
  });
  return findSkills(locations, root, isIgnored).map((file) =>
    path.relative(root, file).replaceAll(path.sep, '/'),
  );
}

/**
 * Lists the rules that a skill breaks.
 *
 * @param file - The path of its `SKILL.md`.
 * @returns The rules, without duplicates.
 */
function brokenRules(file: string): string[] {
  return [...new Set(validateSkill(file).map(({ rule }) => rule))];
}

/**
 * Runs the script in the temporary folder.
 *
 * @param args - The arguments of the command line.
 * @returns The exit code and the output.
 */
function run(...args: string[]): SpawnSyncReturns<string> {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    encoding: 'utf8',
  });
}

describe('findSkills', () => {
  beforeEach(() => {
    writeSkill('skills/review-code');
    writeSkill('skills/old/write-tests');
    writeSkill('other/fix-bugs');
  });

  it('finds every skill in a folder', () => {
    expect(find(['.'])).toEqual([
      'other/fix-bugs/SKILL.md',
      'skills/old/write-tests/SKILL.md',
      'skills/review-code/SKILL.md',
    ]);
  });

  it.each(['skills', 'skills/**', 'skills/**/SKILL.md'])(
    'looks only in %s',
    (location) => {
      expect(find([location])).toEqual([
        'skills/old/write-tests/SKILL.md',
        'skills/review-code/SKILL.md',
      ]);
    },
  );

  it('looks in the folders that a glob matches', () => {
    expect(find(['skills/review-*'])).toEqual(['skills/review-code/SKILL.md']);
  });

  it('refuses a location that does not exist', () => {
    expect(() => find(['skils'])).toThrow('"skils" is not a file');
  });

  it('accepts a glob that matches nothing', () => {
    expect(find(['missing/**'])).toEqual([]);
  });

  it.each(['skills/old', './skills/old/', '^skills/old$', 'write-.*'])(
    'ignores %s',
    (ignore) => {
      const expected = ['skills/review-code/SKILL.md'];

      expect(find(['skills'], [ignore])).toEqual(expected);
      expect(find(['skills/**'], [ignore])).toEqual(expected);
      expect(find(['skills/**/SKILL.md'], [ignore])).toEqual(expected);
    },
  );

  it('accepts more than one value to ignore', () => {
    expect(find(['.'], ['other', 'old'])).toEqual([
      'skills/review-code/SKILL.md',
    ]);
  });

  it('refuses a value to ignore that is not valid', () => {
    expect(() => find(['.'], ['['])).toThrow('--ignore "["');
  });

  it('ignores what Git ignores only when asked', () => {
    execFileSync('git', ['init', '--quiet'], { cwd: root });
    write('.gitignore', 'old/\nfix-*\n');

    expect(find(['.'])).toHaveLength(3);
    expect(find(['.'], [], true)).toEqual(['skills/review-code/SKILL.md']);
    expect(find(['skills/**'], [], true)).toEqual([
      'skills/review-code/SKILL.md',
    ]);
  });

  it('finds a skill with the wrong case, but not a page about skills', () => {
    const fields = `---\nname: a\n---\n`;
    write('wrong/write-docs/skill.md', fields);
    write('wrong/docs/skill.md', '# Skills\n');

    expect(find(['wrong'])).toEqual(['wrong/write-docs/skill.md']);
  });
});

describe('validateSkill', () => {
  it('accepts a valid skill, with every optional field', () => {
    const file = writeSkill('review-code', {
      fields: `name: review-code\ndescription: >-\n  ${description}\nlicense: MIT\ncompatibility: Needs Git\nallowed-tools: Read\nmetadata:\n  version: "1.0"`,
      text: `${body}2. Use the [list](references/list.md#bugs).\n`,
    });
    write('review-code/references/list.md');
    write('review-code/assets/template.md');
    write('review-code/scripts/run.ts');

    expect(validateSkill(file)).toEqual([]);
  });

  it('accepts Windows line endings', () => {
    const file = writeSkill('review-code');
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll('\n', '\r\n'));

    expect(validateSkill(file)).toEqual([]);
  });

  it.each([
    ['Review-Code', 'valid-name'],
    ['review--code', 'valid-name'],
    ['review-code-', 'valid-name'],
    ['ask-claude', 'valid-name'],
    [`review-${'a'.repeat(58)}`, 'valid-name'],
    ['review', 'verb-and-object'],
    ['reviewing-code', 'verb-and-object'],
  ])('refuses the name %s', (name, rule) => {
    expect(brokenRules(writeSkill(name))).toEqual([rule]);
  });

  it.each(['spring-clean', 'bring-code', 'ping-server', 'sling-code'])(
    'accepts the name %s, whose verb only ends like a gerund',
    (name) => {
      expect(brokenRules(writeSkill(name))).toEqual([]);
    },
  );

  it('refuses a gerund whose only other vowel is a y', () => {
    expect(brokenRules(writeSkill('trying-code'))).toEqual(['verb-and-object']);
  });

  it('refuses a name that is not the name of the folder', () => {
    const fields = `name: write-tests\ndescription: ${description}`;

    expect(brokenRules(writeSkill('review-code', { fields }))).toEqual([
      'valid-name',
    ]);
  });

  it('refuses the name of the plugin', () => {
    write('.claude-plugin/plugin.json', '{ "name": "rede" }');

    expect(brokenRules(writeSkill('skills/write-rede-commit'))).toEqual([
      'no-plugin-name',
    ]);
    expect(brokenRules(writeSkill('skills/write-redesign'))).toEqual([]);
  });

  it.each([
    ['no moment to use it', 'Reviews code.'],
    ['only the moment to use it', 'Use when the user asks for a review.'],
    ['an imperative', 'Review code. Use when the user asks for a review.'],
    ['XML tags', 'Reviews <b>code</b>. Use when the user asks for it.'],
    ['1025 characters', `Reviews. Use when ${'a'.repeat(1007)}`],
    ['nothing', '""'],
  ])('refuses a description with %s', (_, value) => {
    const fields = `name: review-code\ndescription: ${value}`;

    expect(brokenRules(writeSkill('review-code', { fields }))).toEqual([
      'clear-description',
    ]);
  });

  it.each([
    ['an unknown field', 'version: 1'],
    ['a version that is a number', 'metadata:\n  version: 1.0'],
    ['a list of tools', 'allowed-tools: [Read]'],
    ['a long compatibility', `compatibility: ${'a'.repeat(501)}`],
  ])('refuses %s', (_, field) => {
    const fields = `name: review-code\ndescription: ${description}\n${field}`;

    expect(brokenRules(writeSkill('review-code', { fields }))).toEqual([
      'specification',
    ]);
  });

  it.each([
    ['no frontmatter', body],
    ['empty frontmatter', `---\n---\n${body}`],
    ['broken YAML', `---\nname: a: b\n---\n${body}`],
  ])('refuses %s', (_, content) => {
    expect(brokenRules(write('review-code/SKILL.md', content))).toEqual([
      'specification',
    ]);
  });

  it.each([
    ['no title', '1. Read the diff.\n', 'numbered-steps'],
    ['no steps', '# Review\n\nRead it.\n', 'numbered-steps'],
    [
      'steps only in a code block',
      '# Review\n\n```md\n1. Read it.\n```\n',
      'numbered-steps',
    ],
    ['500 lines', body + '\n'.repeat(492), 'short-skill-file'],
  ])('refuses a text with %s', (_, text, rule) => {
    expect(brokenRules(writeSkill('review-code', { text }))).toEqual([rule]);
  });

  it('refuses other files and folders', () => {
    const file = writeSkill('review-code');
    write('review-code/notes.md');
    write('review-code/stuff/doc.md');

    expect(validateSkill(file).map(({ rule }) => rule)).toEqual([
      'standard-folders',
      'standard-folders',
    ]);
  });

  it('refuses a reference without a direct link', () => {
    const file = writeSkill('review-code');
    write('review-code/references/list.md');

    expect(brokenRules(file)).toEqual(['direct-references']);
  });

  it.each([
    ['inline code', 'Write `[list](references/list.md)`.'],
    ['longer inline code', 'Write ``a ` [list](references/list.md)``.'],
    ['inline code on two lines', 'Write `a\n[list](references/list.md)`.'],
    ['a definition without a use', '[list]: references/list.md'],
    [
      'a definition whose label is only the text of another link',
      '[list](https://example.org)\n\n[list]: references/list.md',
    ],
    [
      'a definition that only inline code uses',
      'Write `[list]`.\n\n[list]: references/list.md',
    ],
  ])('refuses a reference with a link only in %s', (_, text) => {
    const file = writeSkill('review-code', { text: `${body}\n${text}\n` });
    write('review-code/references/list.md');

    expect(brokenRules(file)).toEqual(['direct-references']);
  });

  it.each([
    ['a link', 'Read [it](references/list.md).'],
    ['a link with code as its text', 'Read [`list`](references/list.md).'],
    ['a link between inline code', 'Use `a`, [it](references/list.md), `b`.'],
    [
      'a link after a backtick that opens nothing',
      'A ` here.\n\nRead [it](references/list.md).\n\nA ` there.',
    ],
    [
      'a full reference',
      'Read [it][The  List].\n\n[the list]: references/list.md',
    ],
    ['a collapsed reference', 'Read [it][].\n\n[it]: references/list.md'],
    ['a short reference', 'Read [it].\n\n[it]: references/list.md'],
    [
      'a reference with code as its label',
      'Read [`it`].\n\n[`it`]: references/list.md',
    ],
  ])('accepts a reference with %s', (_, text) => {
    const file = writeSkill('review-code', { text: `${body}\n${text}\n` });
    write('review-code/references/list.md');

    expect(brokenRules(file)).toEqual([]);
  });

  it('refuses a file name with the wrong case', () => {
    const file = write(
      'review-code/skill.md',
      `---\nname: review-code\ndescription: ${description}\n---\n${body}`,
    );

    expect(brokenRules(file)).toEqual(['standard-folders']);
  });
});

describe('command line', () => {
  it('exits with 0 when every skill is valid', () => {
    writeSkill('skills/review-code');
    const { status, stdout } = run();

    expect(status).toBe(0);
    expect(stdout).toBe('Every skill is valid (1).\n');
  });

  it('exits with 1, names the rule, and changes nothing', () => {
    const file = writeSkill('skills/review');
    const content = readFileSync(file, 'utf8');
    const { status, stderr } = run('skills/**');

    expect(status).toBe(1);
    expect(stderr).toContain('skills/review/SKILL.md\n  verb-and-object: ');
    expect(readFileSync(file, 'utf8')).toBe(content);
    expect(readdirSync(path.dirname(file))).toEqual(['SKILL.md']);
  });

  it('asks to install Git only when it needs it', () => {
    writeSkill('skills/review-code');
    const options = {
      cwd: root,
      encoding: 'utf8',
      env: { PATH: root },
    } as const;
    const node = process.execPath;
    const withGit = spawnSync(node, [script, '--include-gitignore'], options);
    const withoutGit = spawnSync(node, [script], options);

    expect(withGit.status).toBe(1);
    expect(withGit.stderr).toMatch(/^The command "git" is not installed/u);
    expect(withoutGit.status).toBe(0);
  });

  it('refuses --include-gitignore outside a Git repository', () => {
    const { status, stderr } = run('--include-gitignore');

    expect(status).toBe(1);
    expect(stderr).toBe(
      '--include-gitignore works only in a Git repository.\n',
    );
  });

  it('prints only the message of an error', () => {
    const { status, stderr } = run('missing');

    expect(status).toBe(1);
    expect(stderr).toBe('"missing" is not a file or a folder that exists.\n');
  });
});
