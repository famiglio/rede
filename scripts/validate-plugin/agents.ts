/**
 * @file The agents that can check the plugin, and how each one does it.
 */

/**
 * How to check the plugin with an agent.
 */
export interface AgentCheck {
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
export const AGENTS = {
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
 * The command of an agent.
 */
export type Agent = keyof typeof AGENTS;
