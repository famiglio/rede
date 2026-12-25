/**
 * @file Reads one skill for OpenCode.
 */

import path from 'node:path';

import { readInside } from './read-inside.ts';
import type { Skill } from './skill.ts';

/**
 * Reads one skill. Its text gets the real folder of the plugin in place of
 * `${CLAUDE_PLUGIN_ROOT}`, which OpenCode does not replace.
 *
 * @param root - The folder of the plugin.
 * @param id - The name of the folder of the skill.
 * @returns The skill, without its frontmatter in the text.
 */
export function readSkill(root: string, id: string): Skill {
  // 1. Split the file into its frontmatter and its text.
  const file = path.join(root, 'skills', id, 'SKILL.md');
  const text = readInside(root, file).replaceAll('\r\n', '\n');
  const groups = /^---\n(?<fields>.*?)\n---\n(?<content>.*)$/su.exec(
    text,
  )?.groups;
  const content = groups?.['content'];
  const description = /^description: (?<value>.+)$/mu.exec(
    groups?.['fields'] ?? '',
  )?.groups?.['value'];
  if (content === undefined || description === undefined) {
    throw new Error(`${file} must have a frontmatter with a description.`);
  }

  // 2. Give OpenCode the text with the real paths.
  return {
    content: content.replaceAll('${CLAUDE_PLUGIN_ROOT}', () => root).trim(),
    description,
    id,
    name: id,
    path: file,
  };
}
