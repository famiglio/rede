/**
 * @file The OpenCode plugin of rede. It registers every skill of `skills/`,
 * because OpenCode does not read the manifests of the other agents. OpenCode
 * gives the context to `setup`, so the plugin needs no dependency.
 * @see {@link https://opencode.ai/docs/build/plugins/server/ | Server plugins}
 */

import path from 'node:path';

import { readSkills } from './read-skills.ts';
import type { Skill } from './skill.ts';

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
