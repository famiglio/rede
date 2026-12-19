/**
 * @file Checks the plugin in the current folder with the commands of the
 * agents that load it. Uses the agents that are installed, or only the one of
 * `--agent`, which must be. The commands run with a temporary home folder, so
 * they never change the settings of the person. Only checks: the problems need
 * a person, so there is no `--fix`.
 */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { commandCall } from './lib/command-call.ts';
import { hasCommand, requireCommand } from './lib/require-command.ts';

/**
 * How to check the plugin with an agent.
 */
interface AgentCheck {
  /**
   * The arguments of each command to run, in order.
   */
  readonly commands: readonly (readonly string[])[];
  /**
   * The name that people know.
   */
  readonly name: string;
  /**
   * Whether the agent answers on its input and output, and lists the skills.
   */
  readonly listsSkills?: boolean;
  /**
   * The page that says how to install it.
   */
  readonly url: string;
}

/**
 * The agents that can check the plugin without signing in, by the name of
 * their command. OpenCode is not here, because its command starts a service
 * that keeps running: `opencode/server.test.ts` checks its plugin.
 */
const AGENTS = {
  agy: {
    commands: [['plugin', 'validate', '.']],
    name: 'Antigravity',
    url: 'https://antigravity.google/cli',
  },
  auggie: {
    commands: [['--mode', 'rpc', '--plugin-dir', '.']],
    listsSkills: true,
    name: 'Auggie',
    url: 'https://docs.augmentcode.com/cli/overview',
  },
  claude: {
    commands: [['plugin', 'validate', '.']],
    name: 'Claude Code',
    url: 'https://code.claude.com/docs/en/setup',
  },
  codex: {
    commands: [
      ['plugin', 'marketplace', 'add', './'],
      ['plugin', 'add', 'rede@famiglio'],
    ],
    name: 'Codex',
    url: 'https://developers.openai.com/codex/cli',
  },
  copilot: {
    commands: [
      ['plugin', 'marketplace', 'add', './'],
      ['plugin', 'install', 'rede@famiglio'],
    ],
    name: 'GitHub Copilot CLI',
    url: 'https://docs.github.com/en/copilot/how-tos/copilot-cli',
  },
  grok: {
    commands: [['plugin', 'validate', '.']],
    name: 'Grok Build',
    url: 'https://docs.grok.com/build',
  },
  pi: {
    commands: [['--mode', 'rpc', '--extension', '.']],
    listsSkills: true,
    name: 'Pi',
    url: 'https://docs.pi.dev/latest',
  },
} as const satisfies Record<string, AgentCheck>;

/**
 * The variables that move the settings of an agent out of the home folder.
 */
const SETTINGS_VARIABLES = new Set([
  'CODEX_HOME',
  'COPILOT_HOME',
  'PI_CODING_AGENT_DIR',
  'XDG_CACHE_HOME',
  'XDG_CONFIG_HOME',
  'XDG_DATA_HOME',
  'XDG_STATE_HOME',
]);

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
    `--agent must be one of ${known.join(', ')}, not "${values.agent}".`,
  );
}

/**
 * Finds the skills of the plugin that an agent did not list.
 *
 * @param output - What the agent printed.
 * @returns The names of the missing skills.
 */
function findMissingSkills(output: string): string[] {
  return readdirSync('skills', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => !output.includes(`"skill:${name}"`));
}

/**
 * Checks the plugin in the current folder with one agent, and shows what its
 * commands print.
 *
 * @param agent - The agent to use.
 * @param home - The home folder that the agent sees.
 * @returns Whether the plugin is valid.
 */
function isValidFor(agent: Agent, home: string): boolean {
  const check: AgentCheck = AGENTS[agent];
  const env = {
    ...Object.fromEntries(
      Object.entries(process.env).filter(
        ([name]) => !SETTINGS_VARIABLES.has(name),
      ),
    ),
    HOME: home,
    USERPROFILE: home,
  };
  return check.commands.every((command) => {
    const { args, file, shell } = commandCall(agent, command);
    const { error, status, stdout } = spawnSync(file, args, {
      encoding: 'utf8',
      env,
      input: check.listsSkills ? '{"type":"get_commands"}\n' : '',
      maxBuffer: 64 * 1024 * 1024,
      shell,
      stdio: ['pipe', check.listsSkills ? 'pipe' : 'inherit', 'inherit'],
      timeout: 120_000,
    });
    if (error) {
      throw new Error(`Could not run ${agent}: ${error.message}`, {
        cause: error,
      });
    }
    if (status !== 0 || !check.listsSkills) return status === 0;

    const missing = findMissingSkills(stdout);
    console.log(
      missing.length === 0
        ? 'It lists every skill.'
        : `It does not list these skills: ${missing.join(', ')}.`,
    );
    return missing.length === 0;
  });
}

/**
 * Keeps the agents that are installed. Says which ones it leaves out, and
 * stops when there is none, or when the person asked for a missing one.
 *
 * @param agents - The agents to look for.
 * @returns The installed ones.
 */
function keepInstalled(agents: readonly Agent[]): Agent[] {
  const installed = agents.filter((agent) => hasCommand(agent));
  const [first] = agents;
  if (first !== undefined && installed.length === 0) {
    const { name, url } = AGENTS[first];
    requireCommand(first, {
      reason: `The script needs it to check the plugin the way ${name} loads it.`,
      url,
    });
  }
  const skipped = agents.filter((agent) => !installed.includes(agent));
  if (skipped.length > 0) {
    console.warn(`Not installed, so not checked: ${skipped.join(', ')}.`);
  }
  return installed;
}

/**
 * Runs the script from the command line.
 */
function main(): void {
  const agents = keepInstalled(selectAgents(process.argv.slice(2)));
  const failed = agents.filter((agent) => {
    console.log(`\n${AGENTS[agent].name} (${agent})\n`);
    const home = mkdtempSync(path.join(tmpdir(), 'validate-plugin-home-'));
    try {
      return !isValidFor(agent, home);
    } finally {
      rmSync(home, { force: true, maxRetries: 3, recursive: true });
    }
  });
  if (failed.length === 0) {
    console.log(`\nThe plugin is valid for ${agents.join(', ')}.`);
    return;
  }
  console.error(
    `\nThe plugin is not valid for ${failed.join(', ')}. Fix the errors above, then run this script again.`,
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
