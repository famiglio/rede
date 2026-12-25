/**
 * @file Reads which agents to use.
 */

import { parseArgs } from 'node:util';

import { type Agent, AGENTS } from './agents.ts';
import { isAgent } from './is-agent.ts';

/**
 * Finds the agents to check the plugin with.
 *
 * @param args - The arguments of the command line.
 * @returns The one of `--agent`, or all of them without it.
 */
export function selectAgents(args: readonly string[]): Agent[] {
  const { values } = parseArgs({
    args: [...args],
    options: { agent: { type: 'string' } },
  });

  // Without the option, use all of them. With it, refuse a name that we do not
  // know.
  const known = Object.keys(AGENTS).filter((agent) => isAgent(agent));
  if (values.agent === undefined) return known;
  if (isAgent(values.agent)) return [values.agent];
  throw new Error(
    `--agent must be one of ${known.join(', ')}, not "${values.agent}".`,
  );
}
