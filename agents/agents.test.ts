/**
 * @file Tests of the subagents of the plugin. Claude Code ignores some fields
 * without an error, and a wrong skill name fails only when a session runs:
 * these tests find the mistake first.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const ROOT = path.dirname(import.meta.dirname);

/**
 * The frontmatter and body of a subagent file.
 */
interface Subagent {
  readonly body: string;
  readonly fields: {
    readonly description: string;
    readonly name: string;
    readonly tools: readonly string[];
  };
}

const files = readdirSync(import.meta.dirname)
  .filter((file) => file.endsWith('.md'))
  .toSorted((a, b) => a.localeCompare(b));

/**
 * Reads the frontmatter and body of a subagent.
 *
 * @param file - The name of its file.
 * @returns Its fields and body text.
 */
function readSubagent(file: string): Subagent {
  const text = readFileSync(path.join(import.meta.dirname, file), 'utf8');
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/u.exec(text);
  if (!match) throw new Error(`${file} has no YAML frontmatter.`);
  const [, frontmatter = '', body = ''] = match;
  // The tests below check every field that this type names.
  const fields = parse(frontmatter) as Subagent['fields'];
  return { body, fields };
}

describe('the subagents', () => {
  it('are the ones that the README names', () => {
    const readme = readFileSync(path.join(ROOT, 'README.md'), 'utf8');

    expect(files).toEqual(['auditor.md', 'reviewer.md']);
    for (const file of files) {
      expect(readme).toContain(`\`rede:${path.parse(file).name}\``);
    }
  });

  it.each(files)('%s has the name of its file, and a description', (file) => {
    const {
      fields: { description, name },
    } = readSubagent(file);

    expect(name).toBe(path.parse(file).name);
    expect(description).toMatch(/ Use for /u);
  });

  it.each(files)('%s names skills that exist, with their full name', (file) => {
    const { body } = readSubagent(file);
    const skills: string[] = [];
    for (const [, name = ''] of body.matchAll(/`rede:([^`]+)`/gu)) {
      skills.push(name);
    }

    expect(skills.length).toBeGreaterThan(0);
    for (const skill of skills) {
      expect(existsSync(path.join(ROOT, 'skills', skill, 'SKILL.md'))).toBe(
        true,
      );
    }
  });

  // In Claude Code, preloaded skills do not apply their `allowed-tools`, so
  // the subagent cannot read the standards of the plugin.
  it.each(files)(
    '%s loads skills with the Skill tool, not with the skills field',
    (file) => {
      const { fields } = readSubagent(file);

      expect(fields).not.toHaveProperty('skills');
      expect(fields.tools).toContain('Skill');
    },
  );

  // Antigravity skips a subagent whose tools are one text with commas.
  it.each(files)('%s has a list of tools, and none edits files', (file) => {
    expect(readSubagent(file).fields.tools).toEqual([
      'Bash',
      'Glob',
      'Grep',
      'Read',
      'Skill',
    ]);
  });

  it.each(files)('%s has no field that a plugin cannot set', (file) => {
    const { fields } = readSubagent(file);

    for (const field of [
      'hooks',
      'initialPrompt',
      'mcpServers',
      'permissionMode',
    ]) {
      expect(fields).not.toHaveProperty(field);
    }
  });
});

describe('package.json', () => {
  it('packs the subagents, without the tests', () => {
    // package.json is a JSON object whose `files` field lists the packed paths.
    const { files: packed } = JSON.parse(
      readFileSync(path.join(ROOT, 'package.json'), 'utf8'),
    ) as { files: string[] };

    expect(packed).toContain('agents/*.md');
    expect(packed).not.toContain('agents');
  });
});
