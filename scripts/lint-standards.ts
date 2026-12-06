/**
 * @file Checks the standards in standards/, the skills in skills/, and the rules in
 * rules/ against their templates, in the assets/ of the create-agent-skill,
 * create-agent-rule, and create-standard skills, and the prompts in
 * prompts/ against the form in docs/architecture.md.
 *
 * With `--base <ref>`, it also warns about standards that may be out of date,
 * because their skill or rule changed since that Git ref and they did not.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, globSync, readFileSync } from 'node:fs';
import path from 'node:path';

const labels = new Set(
  readFileSync('.config/standards/labels.txt', 'utf8')
    .split(/\r?\n/)
    .filter(Boolean),
);
const standards = globSync('standards/*.md')
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => path.basename(file) !== 'README.md');
const skills = globSync('skills/*/').map((folder) =>
  path.basename(folder.replaceAll('\\', '/')),
);
const rules = globSync('rules/*.md').map((file) => path.basename(file, '.md'));
const prompts = globSync('prompts/*/*.md').map((file) =>
  file.replaceAll('\\', '/'),
);
const index = readFileSync('standards/README.md', 'utf8');
const errors: string[] = [];
// The verbs that start the name of a task skill, in the imperative. Guides start with a gerund. Add a verb when a new skill needs it.
const verbs = new Set([
  'audit',
  'bootstrap',
  'build',
  'commit',
  'configure',
  'create',
  'encrypt',
  'handle',
  'manage',
  'name',
  'plan',
  'publish',
  'review',
  'run',
  'secure',
  'set',
  'test',
  'update',
  'use',
  'validate',
  'version',
  'write',
]);
/**
The skills that each rule names, by rule name.
*/
const ruleSkills = new Map<string, string[]>();

/**
 * Reads the frontmatter of a Markdown file.
 *
 * @param file - The path of the file.
 * @returns The lines between the `---` markers.
 */
function readFrontmatter(file: string): string {
  return /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(file, 'utf8'))?.[1] ?? '';
}

/**
 * Reads a list such as `[a, b]` from the frontmatter.
 *
 * @param frontmatter - The lines between the `---` markers.
 * @param key - The name of the field.
 * @returns The items of the list.
 */
function readList(frontmatter: string, key: string): string[] {
  const match = new RegExp(String.raw`^${key}:\s*\[([^\]]*)\]`, 'm').exec(
    frontmatter,
  );
  return (match?.[1] ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Reads a text field from the frontmatter.
 *
 * @param frontmatter - The lines between the `---` markers.
 * @param key - The name of the field.
 * @returns The text without quotes.
 */
function readText(frontmatter: string, key: string): string {
  const value = new RegExp(`^${key}: (.+)$`, 'm').exec(frontmatter)?.[1] ?? '';
  return /^'.*'$/.test(value)
    ? value.slice(1, -1).replaceAll("''", "'")
    : value.replace(/^"(.*)"$/, '$1');
}

/**
 * Removes fenced examples without changing the boundaries of prose lines.
 *
 * @param text - The Markdown content.
 * @returns The lines outside fenced code blocks.
 */
function withoutFencedCode(text: string): string {
  const prose: string[] = [];
  let fence = '';
  for (const line of text.split(/\r?\n/)) {
    const [, marker = '', rest = ''] =
      /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line) ?? [];
    if (fence) {
      if (
        marker[0] === fence[0] &&
        marker.length >= fence.length &&
        /^[ \t]*$/.test(rest)
      ) {
        fence = '';
      }
    } else if (marker && (marker.startsWith('~') || !rest.includes('`'))) {
      fence = marker;
    } else {
      prose.push(line);
    }
  }
  return prose.join('\n');
}

/**
 * Checks a skill against skills/create-agent-skill/assets/skill.template.md.
 *
 * @param name - The name of the skill's folder.
 * @see https://agentskills.io/specification
 */
function checkSkill(name: string): void {
  const file = `skills/${name}/SKILL.md`;
  if (!existsSync(file)) {
    errors.push(`skills/${name}: add a SKILL.md.`);
    return;
  }
  const frontmatter = readFrontmatter(file);

  if (
    !/^name: .+\ndescription: .+\nlicense: .+\n(?:compatibility: .+\n)?metadata:(?:\n {2}[a-z-]+: .+)+$/.test(
      frontmatter,
    )
  ) {
    errors.push(
      `${file}: the frontmatter does not match skills/create-agent-skill/assets/skill.template.md.`,
    );
  }
  if (readText(frontmatter, 'name') !== name) {
    errors.push(`${file}: "name" must match the folder name.`);
  }
  if (name.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
    errors.push(`${file}: the name must be kebab-case, up to 64 characters.`);
  }
  if (
    !(verbs.has(name.split('-', 1)[0] ?? '') || /^[a-z]+ing-/.test(name)) ||
    /\b(?:anthropic|claude)\b/.test(name)
  ) {
    errors.push(
      `${file}: start the name with a verb in the imperative from the list in scripts/lint-standards.ts, such as configure-eslint, or with a gerund for a guide, such as writing-commit-messages, and do not use "anthropic" or "claude".`,
    );
  }
  if (readText(frontmatter, 'description').length > 1024) {
    errors.push(`${file}: "description" is longer than 1024 characters.`);
  }
  if (readText(frontmatter, 'compatibility').length > 500) {
    errors.push(`${file}: "compatibility" is longer than 500 characters.`);
  }
  if (!existsSync(`standards/${name}.md`)) {
    errors.push(`${file}: add the standard standards/${name}.md.`);
  }

  const title =
    /^# (.+)$/m.exec(withoutFencedCode(readFileSync(file, 'utf8')))?.[1] ?? '';
  if (
    title.toLowerCase().replaceAll(/[^a-z0-9]/g, '') !==
    name.replaceAll('-', '')
  ) {
    errors.push(
      `${file}: the title must be the name in title case, such as "# Configure ESLint" for configure-eslint.`,
    );
  }

  const skillLines = readFileSync(file, 'utf8').split('\n').length;
  const skillBody = readFileSync(file, 'utf8').replace(
    /^---\n[\s\S]*?\n---\n/,
    '',
  );
  // The Agent Skills specification: under 500 lines, and under about 5000
  // tokens of instructions. A token is about 4 characters of English.
  if (skillLines > 500) {
    errors.push(
      `${file}: ${skillLines} lines, more than 500. Move tasks to references/.`,
    );
  }
  if (skillBody.length / 4 > 5000) {
    errors.push(
      `${file}: about ${Math.round(skillBody.length / 4)} tokens, more than 5000. Move tasks to references/.`,
    );
  }
  if (globSync(`skills/${name}/assets/**/SKILL.md`).length > 0) {
    errors.push(
      `skills/${name}/assets: rename SKILL.md to skill.template.md, or agents load it as a skill.`,
    );
  }

  const references = globSync(`skills/${name}/references/*.md`).map((item) =>
    item.replaceAll('\\', '/'),
  );
  const skillText = readFileSync(file, 'utf8');
  for (const reference of references) {
    const relative = reference.slice(`skills/${name}/`.length);
    if (!skillText.includes(`](${relative})`)) {
      errors.push(`${file}: link to ${relative}, or remove it.`);
    }
    const text = readFileSync(reference, 'utf8');
    const titles = withoutFencedCode(text).match(/^# /gm);
    if (!/^# .+\r?\n/.test(text) || titles?.length !== 1) {
      errors.push(
        `${reference}: start with one "# " title, with no frontmatter.`,
      );
    }
  }
  for (const item of [file, ...references]) {
    checkLinks(item, readFileSync(item, 'utf8'));
  }
}

/**
 * Checks that the relative links of a skill file point to existing files.
 *
 * @param file - The path of the file, such as `skills/write-adr/SKILL.md`.
 * @param text - The content of the file.
 */
function checkLinks(file: string, text: string): void {
  const prose = withoutFencedCode(text);
  for (const [, link = ''] of prose.matchAll(/\]\(([^)#\s]+)/g)) {
    if (/^[a-z]+:/.test(link)) continue;
    if (!existsSync(path.join(path.dirname(file), link))) {
      errors.push(`${file}: ${link} does not exist.`);
    }
  }
}

/**
 * Checks a rule against skills/create-agent-rule/assets/rule.template.md.
 *
 * @param name - The name of the rule's file, without `.md`.
 */
function checkRule(name: string): void {
  const file = `rules/${name}.md`;
  if (
    !/^description: .+\ntrigger: (?:glob(?=\nglobs)|always_on|manual|model_decision)(?:\nglobs: [^[\s].*)?$/.test(
      readFrontmatter(file),
    )
  ) {
    errors.push(
      `${file}: the frontmatter does not match skills/create-agent-rule/assets/rule.template.md.`,
    );
  }
  const text = readFileSync(file, 'utf8');
  const paths = text
    .matchAll(/skills\/([a-z0-9-]+)\/SKILL\.md/g)
    .map((match) => match[1] ?? '');
  const mentions = text
    .matchAll(/((?:`[a-z0-9-]+`(?:,? (?:and |or )?)?)+) skills?\b/g)
    .flatMap((match) =>
      (match[1] ?? '').matchAll(/`([a-z0-9-]+)`/g).map((item) => item[1] ?? ''),
    );
  const named = [...paths, ...mentions];
  ruleSkills.set(name, named);
  if (named.length === 0) {
    errors.push(
      `${file}: name its skill, such as "Use the \`commit-change\` skill", because Claude Code does not load rules.`,
    );
  }
  for (const skill of named) {
    if (!skills.includes(skill)) {
      errors.push(`${file}: the skill ${skill} does not exist.`);
    }
  }

  const copilot = readFileSync('.github/copilot-instructions.md', 'utf8');
  const globs = readText(readFrontmatter(file), 'globs').replaceAll(' ', '');
  const instructions = `.github/instructions/${name}.instructions.md`;
  if (globs) {
    if (
      !existsSync(instructions) ||
      readText(readFrontmatter(instructions), 'applyTo') !== globs
    ) {
      errors.push(
        `${file}: add ${instructions} with "applyTo" set to '${globs}'.`,
      );
    }
  } else if (!copilot.includes(`(../rules/${name}.md)`)) {
    errors.push(`${file}: list the rule in .github/copilot-instructions.md.`);
  }
}

/**
 * Checks a standard against skills/create-standard/assets/standard.template.md.
 *
 * @param file - A path such as `standards/write-adr.md`.
 */
function checkStandard(file: string): void {
  const name = path.basename(file, '.md');
  const text = readFileSync(file, 'utf8');
  const frontmatter = readFrontmatter(file);
  const standardLabels = readList(frontmatter, 'labels');
  const description = readText(frontmatter, 'description');

  if (!index.includes(`](./${name}.md)`)) {
    errors.push(`${file}: list the standard in standards/README.md.`);
  }
  if (readText(frontmatter, 'id') !== name) {
    errors.push(`${file}: "id" must match the file name.`);
  }
  if (!description || !text.includes(`\n> ${description}\n`)) {
    errors.push(`${file}: "description" must match the text under the title.`);
  }
  if (standardLabels.length === 0)
    errors.push(`${file}: add at least one label.`);
  for (const label of standardLabels) {
    if (!labels.has(label)) {
      errors.push(
        `${file}: "${label}" is not in .config/standards/labels.txt.`,
      );
    }
  }
  for (const [, link = ''] of text.matchAll(/\]\((\.{1,2}\/[^)#]+)/g)) {
    if (
      !/^(?:\.\/[a-z0-9-]+\.md|\.\.\/skills\/[a-z0-9-]+\/SKILL\.md|\.\.\/rules\/[a-z0-9-]+\.md)$/.test(
        link,
      )
    ) {
      errors.push(
        `${file}: include the example instead of linking to ${link}.`,
      );
    } else if (!existsSync(path.join('standards', link))) {
      errors.push(`${file}: ${link} does not exist.`);
    }
  }

  const headings = text
    .replaceAll(/^(`{3,})[\s\S]*?^\1$/gm, '')
    .match(/^#{2,3} .+$/gm)
    ?.join('\n');
  const order =
    /^## Purpose\n## Prerequisites\n## Dependencies\n(?:## .+\n### Correct way\n### Bad way\n)+## Examples\n(?:### .+\n)*## Verification\n## Troubleshooting\n## Related$/;
  if (!order.test(headings ?? '')) {
    errors.push(
      `${file}: the sections do not match skills/create-standard/assets/standard.template.md.`,
    );
  }
}

/**
 * Checks a prompt: its names, its frontmatter, its skills, and its entry in
 * prompts/README.md.
 *
 * @param file - A path such as `prompts/setup/start-node-project.md`.
 */
function checkPrompt(file: string): void {
  const [, topic = '', name = ''] = file.split('/', 3);
  const frontmatter = readFrontmatter(file);
  const named = (
    /^skills:\n((?: {2}- [a-z0-9-]+\n?)+)/m.exec(frontmatter)?.[1] ?? ''
  )
    .matchAll(/- ([a-z0-9-]+)/g)
    .map((match) => match[1] ?? '')
    .toArray();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(topic)) {
    errors.push(`${file}: name the topic folder in kebab-case.`);
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(name)) {
    errors.push(`${file}: name the prompt in kebab-case.`);
  }
  // Claude Code runs each prompt as /rede:<name>, next to the skills.
  const command = path.basename(name, '.md');
  if (skills.includes(command)) {
    errors.push(
      `${file}: rename the prompt, because the skill ${command} has the same name.`,
    );
  }
  if (prompts.filter((item) => item.endsWith(`/${name}`)).length > 1) {
    errors.push(`${file}: another topic has a prompt with the same name.`);
  }
  if (
    !/^description: .+\n(?:argument-hint: .+\n)?skills:(?:\n {2}- [a-z0-9-]+)+$/.test(
      frontmatter,
    )
  ) {
    errors.push(
      `${file}: start with a frontmatter of "description", an optional "argument-hint", and "skills", as in docs/architecture.md.`,
    );
  }
  for (const skill of named) {
    if (!skills.includes(skill)) {
      errors.push(`${file}: the skill ${skill} does not exist.`);
    }
  }
  if (
    !readFileSync('prompts/README.md', 'utf8').includes(`](./${topic}/${name})`)
  ) {
    errors.push(`${file}: list the prompt in prompts/README.md.`);
  }
  checkLinks(file, readFileSync(file, 'utf8'));
}

for (const name of skills) checkSkill(name);
for (const name of rules) checkRule(name);
for (const file of standards) checkStandard(file);
for (const file of prompts) checkPrompt(file);

// Claude Code loads the prompts as commands from the list in its manifest.
const commands = (
  JSON.parse(readFileSync('.claude-plugin/plugin.json', 'utf8')) as {
    commands?: string[];
  }
).commands;
if (
  JSON.stringify(commands) !==
  JSON.stringify(
    prompts.map((file) => `./${file}`).toSorted((a, b) => a.localeCompare(b)),
  )
) {
  errors.push(
    '.claude-plugin/plugin.json: list every prompt in "commands", sorted, as ./prompts/<topic>/<name>.md.',
  );
}

// The configure-coderabbit skill gives projects the configuration of rede itself.
if (
  readFileSync('.coderabbit.yaml', 'utf8') !==
  readFileSync('skills/configure-coderabbit/assets/config.yaml', 'utf8')
) {
  errors.push(
    'skills/configure-coderabbit/assets/config.yaml: make it identical to .coderabbit.yaml.',
  );
}

const baseIndex = process.argv.indexOf('--base');
if (baseIndex !== -1) {
  const range = `${process.argv[baseIndex + 1] ?? 'origin/main'}...HEAD`;
  const changed = execFileSync('git', ['diff', '--name-only', range], {
    encoding: 'utf8',
  }).split('\n');
  for (const file of standards) {
    const name = path.basename(file, '.md');
    const updated = changed.filter(
      (item) =>
        item.startsWith(`skills/${name}/`) ||
        [...ruleSkills].some(
          ([rule, named]) =>
            item === `rules/${rule}.md` && named.includes(name),
        ),
    );
    if (updated.length > 0 && !changed.includes(file)) {
      console.log(
        `::warning file=${file}::${updated.join(', ')} changed. Check if this standard needs an update.`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(
    `Checked ${standards.length} standards, ${skills.length} skills, ${rules.length} rules, and ${prompts.length} prompts.`,
  );
}
