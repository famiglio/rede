/**
 * @file Compares the skills of the plugin with what an agent lists.
 */

import { readdirSync } from 'node:fs';

/**
 * Finds the skills of the plugin that an agent did not list.
 *
 * @param output - What the agent printed.
 * @returns The names of the missing skills.
 */
export function findMissingSkills(output: string): string[] {
  return readdirSync('skills', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => !output.includes(`"skill:${name}"`));
}
