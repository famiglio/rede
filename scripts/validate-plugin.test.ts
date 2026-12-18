/**
 * @file Tests the validate-plugin script, with commands in a temporary folder
 * instead of the real agents.
 */

import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import {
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

describe('selectAgents', () => {
  it('takes every agent without --agent', () => {
    expect(selectAgents([])).toEqual(['agy', 'claude']);
  });

  it.each(['agy', 'claude'])('takes only %s with --agent', (agent) => {
    expect(selectAgents(['--agent', agent])).toEqual([agent]);
  });

  it.each(['', 'codex', 'toString'])('refuses the agent "%s"', (agent) => {
    expect(() => selectAgents([`--agent=${agent}`])).toThrow(
      `--agent must be agy or claude, not "${agent}".`,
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
   * Installs a command that prints its name and its arguments.
   *
   * @param name - The name of the command.
   * @param exitCode - How it ends.
   */
  const install = (name: 'agy' | 'claude', exitCode: number): void => {
    const target = path.join(bin, name === 'agy' ? 'agy' : 'claude');
    writeFileSync(
      target,
      `#!/bin/sh\necho "ran ${name} $*"\nexit ${exitCode}\n`,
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
      env: { PATH: bin },
    });

  it('passes when every agent accepts the plugin, and changes nothing', () => {
    install('agy', 0);
    install('claude', 0);
    const { status, stdout } = runScript();

    expect(status).toBe(0);
    expect(stdout).toContain('ran agy plugin validate .');
    expect(stdout).toContain('ran claude plugin validate .');
    expect(stdout).toContain('The plugin is valid for agy and claude.');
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

  it('runs no agent when one is not installed', () => {
    install('agy', 0);
    const { status, stderr, stdout } = runScript();

    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toContain('The command "claude" is not installed');
  });

  it('needs only the agent of --agent', () => {
    install('claude', 0);
    const { status, stdout } = runScript('--agent', 'claude');

    expect(status).toBe(0);
    expect(stdout).toContain('The plugin is valid for claude.');
    expect(stdout).not.toContain('agy');
  });
});
