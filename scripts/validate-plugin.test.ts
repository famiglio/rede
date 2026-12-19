/**
 * @file Tests the validate-plugin script, with commands in a temporary folder
 * instead of the real agents.
 */

import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { selectAgents } from './validate-plugin.ts';

const script = path.join(import.meta.dirname, 'validate-plugin.ts');
const AGENTS = ['agy', 'auggie', 'claude', 'codex', 'copilot', 'grok', 'pi'];

describe('selectAgents', () => {
  it('takes every agent without --agent', () => {
    expect(selectAgents([])).toEqual(AGENTS);
  });

  it.each(AGENTS)('takes only %s with --agent', (agent) => {
    expect(selectAgents(['--agent', agent])).toEqual([agent]);
  });

  it.each(['', 'opencode', 'toString'])('refuses the agent "%s"', (agent) => {
    expect(() => selectAgents([`--agent=${agent}`])).toThrow(
      `--agent must be one of ${AGENTS.join(', ')}, not "${agent}".`,
    );
  });

  it('refuses an unknown flag', () => {
    expect(() => selectAgents(['--fix'])).toThrow('--fix');
  });
});

// The fake commands are shell scripts, which Windows cannot run.
describe.skipIf(process.platform === 'win32')('the script', () => {
  let root: string;
  let bin: string;
  let plugin: string;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'validate-plugin-'));
    bin = path.join(root, 'bin');
    plugin = path.join(root, 'plugin');
    mkdirSync(bin);
    mkdirSync(plugin);
  });

  afterEach(() => {
    rmSync(root, { recursive: true });
  });

  /**
   * Installs a command that reads its whole input, then prints its name, its
   * arguments and its home folder. If it ended before it read the input, the
   * script could fail with EPIPE.
   *
   * @param name - The name of the command.
   * @param exitCode - How it ends.
   * @param output - What else it prints.
   */
  const install = (name: string, exitCode: number, output = ''): void => {
    writeFileSync(
      path.join(bin, name),
      `#!/bin/sh\nwhile read -r _; do :; done\necho "ran ${name} $*"\necho "home $HOME $CODEX_HOME"\necho '${output}'\nexit ${exitCode}\n`,
      { mode: 0o755 },
    );
  };

  /**
   * Runs the script in the folder of the plugin, with only the fake commands.
   *
   * @param args - The arguments of the command line.
   * @returns The result.
   */
  const runScript = (...args: string[]): SpawnSyncReturns<string> =>
    spawnSync(process.execPath, [script, ...args], {
      cwd: plugin,
      encoding: 'utf8',
      env: { CODEX_HOME: '/real/codex', HOME: '/real/home', PATH: bin },
    });

  it('passes when every agent accepts the plugin, and changes nothing', () => {
    install('agy', 0);
    install('claude', 0);
    const { status, stdout } = runScript();

    expect(status).toBe(0);
    expect(stdout).toContain('ran agy plugin validate .');
    expect(stdout).toContain('ran claude plugin validate .');
    expect(stdout).toContain('The plugin is valid for agy, claude.');
    expect(readdirSync(plugin)).toEqual([]);
  });

  it('runs the other agents after one fails, and says which one failed', () => {
    install('agy', 1);
    install('claude', 0);
    const { status, stderr, stdout } = runScript();

    expect(status).toBe(1);
    expect(stdout).toContain('ran claude');
    expect(stderr).toContain('The plugin is not valid for agy.');
  });

  it('skips the agents that are not installed, and names them', () => {
    install('agy', 0);
    const { status, stderr, stdout } = runScript();

    expect(status).toBe(0);
    expect(stdout).toContain('The plugin is valid for agy.');
    expect(stderr).toContain(
      'Not installed, so not checked: auggie, claude, codex, copilot, grok, pi.',
    );
  });

  it.each([[[]], [['--agent', 'codex']]])(
    'fails when no agent is installed, with the arguments %j',
    (args) => {
      const { status, stderr } = runScript(...args);

      expect(status).toBe(1);
      expect(stderr).toContain('is not installed');
    },
  );

  it('fails when the agent of --agent is missing, even if others exist', () => {
    install('claude', 0);
    const { status, stderr } = runScript('--agent', 'codex');

    expect(status).toBe(1);
    expect(stderr).toContain('The command "codex" is not installed');
  });

  it('gives the agent a temporary home folder, and removes it', () => {
    install('codex', 0);
    const { stdout } = runScript('--agent', 'codex');
    const home = /^home (?<folder>\S+) $/mu.exec(stdout)?.groups?.['folder'];

    expect(stdout).not.toContain('/real/');
    expect(home).toContain('validate-plugin-home-');
    expect(existsSync(home ?? '')).toBe(false);
  });

  it('stops at the first command of an agent that fails', () => {
    install('codex', 1);
    const { status, stdout } = runScript('--agent', 'codex');

    expect(status).toBe(1);
    expect(stdout).toContain('ran codex plugin marketplace add ./');
    expect(stdout).not.toContain('ran codex plugin add');
  });

  it('passes when the agent lists every skill', () => {
    mkdirSync(path.join(plugin, 'skills', 'write-tests'), { recursive: true });
    install('pi', 0, '{"name":"skill:write-tests"}');

    expect(runScript('--agent', 'pi').status).toBe(0);
  });

  it('fails when the agent does not list a skill, and names it', () => {
    mkdirSync(path.join(plugin, 'skills', 'write-tests'), { recursive: true });
    mkdirSync(path.join(plugin, 'skills', 'write-adr'));
    install('pi', 0, '{"name":"skill:write-tests"}');
    const { status, stdout } = runScript('--agent', 'pi');

    expect(status).toBe(1);
    expect(stdout).toContain('It does not list these skills: write-adr.');
  });

  it('needs only the agent of --agent', () => {
    install('claude', 0);
    const { status, stdout } = runScript('--agent', 'claude');

    expect(status).toBe(0);
    expect(stdout).toContain('The plugin is valid for claude.');
    expect(stdout).not.toContain('agy');
  });
});
