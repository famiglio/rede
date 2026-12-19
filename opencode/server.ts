/**
 * @file The OpenCode plugin of rede. It registers every skill of `skills/`,
 * because OpenCode does not read the manifests of the other agents. OpenCode
 * gives the context to `setup`, so the plugin needs no dependency.
 * @see {@link https://opencode.ai/docs/build/plugins/server/ | Server plugins}
 */

import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';

/**
 * A skill, with the fields that OpenCode asks for.
 */
export interface Skill {
  readonly content: string;
  readonly description: string;
  readonly id: string;
  readonly name: string;
  readonly path: string;
}

/**
 * The part of the OpenCode context that the plugin uses.
 */
export interface Context {
  readonly skill: {
    transform(
      callback: (editor: { add(skill: Skill): void }) => void,
    ): Promise<unknown>;
  };
}

/**
 * The folder of the plugin, which holds `skills/` and `standards/`.
 */
const PLUGIN_ROOT = path.dirname(import.meta.dirname);

/**
 * Reads a file of the plugin, after checking that it is not a link to a file
 * outside it.
 *
 * @param root - The folder of the plugin.
 * @param file - The path of the file.
 * @returns The text of the file.
 */
function readInside(root: string, file: string): string {
  const base = realpathSync(root);
  const resolved = realpathSync(file);
  const relative = path.relative(base, resolved);
  if (
    relative === '' ||
    relative.startsWith('..') ||
    path.isAbsolute(relative) ||
    !resolved.startsWith(base + path.sep)
  ) {
    throw new Error(`${file} must stay inside the folder of the plugin.`);
  }
  return readFileSync(resolved, 'utf8');
}

/**
 * Reads one skill. Its text gets the real folder of the plugin in place of
 * `${CLAUDE_PLUGIN_ROOT}`, which OpenCode does not replace.
 *
 * @param root - The folder of the plugin.
 * @param id - The name of the folder of the skill.
 * @returns The skill, without its frontmatter in the text.
 */
function readSkill(root: string, id: string): Skill {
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
  return {
    content: content.replaceAll('${CLAUDE_PLUGIN_ROOT}', () => root).trim(),
    description,
    id,
    name: id,
    path: file,
  };
}

/**
 * Reads every skill of the plugin.
 *
 * @param root - The folder of the plugin.
 * @returns One entry for each folder of `skills/`.
 */
export function readSkills(root: string): Skill[] {
  return readdirSync(path.join(root, 'skills'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .map((id) => readSkill(root, id));
}

export default {
  id: 'rede',

  /**
   * Registers the skills when OpenCode loads the plugin.
   *
   * @param context - What OpenCode gives to the plugin.
   */
  async setup(context: Context): Promise<void> {
    const skills = readSkills(PLUGIN_ROOT);
    await context.skill.transform((editor) => {
      for (const skill of skills) editor.add(skill);
    });
  },
};
