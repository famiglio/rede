/**
 * @file Validates the plugin in the current folder with the command of each
 * agent that loads it: `claude` and `agy`. Checks it with both, or only with
 * the one of `--agent`. Only checks: the problems need a person, so there is
 * no `--fix`.
 */

import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';

import { commandCall } from './lib/command-call.ts';
import { requireCommand } from './lib/require-command.ts';

/**
 * The agents that load the plugin, by the name of their command.
 */
const AGENTS = {
  agy: { name: 'Antigravity', url: 'https://antigravity.google/cli' },
  claude: {
    name: 'Claude Code',
    url: 'https://code.claude.com/docs/en/setup',
  },
} as const;

/**
 * The command of an agent.
 */
type Agent = keyof typeof AGENTS;

/**
 * Says whether a text is the command of an agent that we know.
 *
 * @param value - The text to look at.
 * @returns Whether the script can use it.
 */
function isAgent(value: string): value is Agent {
  return Object.hasOwn(AGENTS, value);
}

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
  const known = Object.keys(AGENTS).filter((agent) => isAgent(agent));
  if (values.agent === undefined) return known;
  if (isAgent(values.agent)) return [values.agent];
  throw new Error(
    `--agent must be ${known.join(' or ')}, not "${values.agent}".`,
  );
}

/**
 * Validates the plugin in the current folder with one agent, and shows what
 * its command prints.
 *
 * @param agent - The agent to use.
 * @returns Whether the plugin is valid.
 */
function isValidFor(agent: Agent): boolean {
  const { args, file, shell } = commandCall(agent, ['plugin', 'validate', '.']);
  const { error, status } = spawnSync(file, args, {
    shell,
    stdio: ['ignore', 'inherit', 'inherit'],
  });
  if (error) {
    throw new Error(`Could not run ${agent}: ${error.message}`, {
      cause: error,
    });
  }
  return status === 0;
}

/**
 * Runs the script from the command line.
 */
function main(): void {
  const agents = selectAgents(process.argv.slice(2));
  for (const agent of agents) {
    const { name, url } = AGENTS[agent];
    requireCommand(agent, {
      reason: `The script needs it to check the plugin the way ${name} loads it.`,
      url,
    });
  }

  const failed = agents.filter((agent) => {
    console.log(`\n${AGENTS[agent].name} (${agent})\n`);
    return !isValidFor(agent);
  });
  if (failed.length === 0) {
    console.log(`\nThe plugin is valid for ${agents.join(' and ')}.`);
    return;
  }
  console.error(
    `\nThe plugin is not valid for ${failed.join(' and ')}. Fix the errors above, then run this script again.`,
  );
  process.exitCode = 1;
}

if (import.meta.main) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
