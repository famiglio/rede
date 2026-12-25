/**
 * @file Reads all the skills for OpenCode.
 */

import { readdirSync } from 'node:fs';
import path from 'node:path';

import { readSkill } from './read-skill.ts';
import type { Skill } from './skill.ts';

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
