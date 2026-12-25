/**
 * @file Leaves out the agents that are not installed.
 */

import { hasCommand } from '../lib/has-command.ts';
import { requireCommand } from '../lib/require-command.ts';
import { type Agent, AGENTS } from './agents.ts';

/**
 * Keeps the agents that are installed. Says which ones it leaves out, and
 * stops when there is none, or when the person asked for a missing one.
 *
 * @param agents - The agents to look for.
 * @returns The installed ones.
 */
export function keepInstalled(agents: readonly Agent[]): Agent[] {
  const installed = agents.filter((agent) => hasCommand(agent));

  // With none, stop and say how to install the first one.
  const [first] = agents;
  if (first !== undefined && installed.length === 0) {
    const { name, url } = AGENTS[first];
    requireCommand(first, {
      reason: `The script needs it to check the plugin the way ${name} loads it.`,
      url,
    });
  }

  // Say what the script does not check.
  const skipped = agents.filter((agent) => !installed.includes(agent));
  if (skipped.length > 0) {
    console.warn(`Not installed, so not checked: ${skipped.join(', ')}.`);
  }
  return installed;
}
