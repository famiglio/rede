/**
 * @file Tests of the OpenCode plugin, with the real skills and with skills
 * written in a temporary folder.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it, onTestFinished } from 'vitest';
import { parse } from 'yaml';

import { readSkills } from './read-skills.ts';
import plugin from './server.ts';
import type { Skill } from './skill.ts';

const ROOT = path.dirname(import.meta.dirname);

/**
 * Creates a plugin with one skill, `write-tests`, in a temporary folder that
 * the end of the test removes.
 *
 * @param text - The text of its `SKILL.md`.
 * @returns The folder of the plugin.
 */
function createPlugin(text: string): string {
  const folder = mkdtempSync(path.join(tmpdir(), 'rede-opencode-'));
  onTestFinished(() => {
    rmSync(folder, { force: true, recursive: true });
  });
  mkdirSync(path.join(folder, 'skills', 'write-tests'), { recursive: true });
  writeFileSync(path.join(folder, 'skills', 'write-tests', 'SKILL.md'), text);
  return folder;
}

describe('readSkills', () => {
  it('reads the description and the text, without the frontmatter', () => {
    const folder = createPlugin(
      '---\nname: write-tests\ndescription: Writes tests: all of them.\nlicense: MIT\n---\n\n# Write tests\n\n1. Start.\n',
    );

    expect(readSkills(folder)).toEqual([
      {
        content: '# Write tests\n\n1. Start.',
        description: 'Writes tests: all of them.',
        id: 'write-tests',
        name: 'write-tests',
        path: path.join(folder, 'skills', 'write-tests', 'SKILL.md'),
      },
    ]);
  });

  it('writes the folder of the plugin in place of the variable', () => {
    const folder = createPlugin(
      '---\ndescription: Writes tests.\n---\nRead `${CLAUDE_PLUGIN_ROOT}/standards/testing.md`.\n',
    );

    expect(readSkills(folder)[0]?.content).toBe(
      `Read \`${folder}/standards/testing.md\`.`,
    );
  });

  it('reads files with Windows line endings', () => {
    const folder = createPlugin(
      '---\r\ndescription: Writes tests.\r\n---\r\n# Write tests\r\n',
    );

    expect(readSkills(folder)[0]).toMatchObject({
      content: '# Write tests',
      description: 'Writes tests.',
    });
  });

  it('skips files next to the folders of the skills', () => {
    const folder = createPlugin('---\ndescription: Writes tests.\n---\n');
    writeFileSync(path.join(folder, 'skills', 'README.md'), '# Skills\n');

    expect(readSkills(folder).map(({ id }) => id)).toEqual(['write-tests']);
  });

  it('refuses a skill that links to a file outside the plugin', () => {
    const other = createPlugin('---\ndescription: Is elsewhere.\n---\n');
    const folder = createPlugin('');
    const file = path.join(folder, 'skills', 'write-tests', 'SKILL.md');
    rmSync(file);
    symlinkSync(path.join(other, 'skills', 'write-tests', 'SKILL.md'), file);

    expect(() => readSkills(folder)).toThrow(
      /SKILL\.md must stay inside the folder of the plugin/u,
    );
  });

  it.each([
    ['no frontmatter', '# Write tests\n'],
    ['no description', '---\nname: write-tests\n---\n# Write tests\n'],
  ])('names the file of a skill with %s', (_, text) => {
    const folder = createPlugin(text);

    expect(() => readSkills(folder)).toThrow(
      /write-tests.SKILL\.md must have a frontmatter with a description/u,
    );
  });
});

describe('setup', () => {
  it('registers every skill of rede, as its YAML describes it', async () => {
    const added: Skill[] = [];

    await plugin.setup({
      skill: {
        transform(callback) {
          callback({
            add(skill) {
              added.push(skill);
            },
          });
          return Promise.resolve();
        },
      },
    });

    const ids = readdirSync(path.join(ROOT, 'skills'));
    expect(new Set(added.map(({ id }) => id))).toEqual(new Set(ids));
    for (const skill of added) {
      const yaml = readFileSync(skill.path, 'utf8').split('---\n', 2)[1] ?? '';
      expect(parse(yaml)).toMatchObject({
        description: skill.description,
        name: skill.id,
      });
      expect(skill.content).not.toContain('CLAUDE_PLUGIN_ROOT');
    }
  });
});

describe('package.json', () => {
  it('gives OpenCode the plugin, and packs it', () => {
    const { exports, files } = JSON.parse(
      readFileSync(path.join(ROOT, 'package.json'), 'utf8'),
    ) as { exports: Record<string, string>; files: string[] };
    const entry = exports['./server'] ?? '';

    expect(existsSync(path.join(ROOT, entry))).toBe(true);
    expect(files).toContain(entry.replace('./', ''));
  });
});
