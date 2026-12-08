/**
 * @file Applies the GitHub settings that a repository does not hold in its
 * files: the merge options, the labels, and the ruleset that protects the
 * default branch (the branch-protection standard). Ported from the Bash
 * script of famiglio/drpx, so that it runs on Linux, macOS and Windows.
 *
 * Usage: `pnpm apply:repository-settings [--dry-run]`. It needs the GitHub CLI, signed
 * in with admin access to the repository. `--dry-run` shows the changes,
 * including the ruleset, without applying them (BP-8).
 */

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

/**
A ruleset as the GitHub API returns it, with the fields this script reads.
*/
export interface Ruleset {
  id: number;
  name: string;
  target?: string;
  conditions?: { ref_name?: { include?: string[] } };
}

/**
A label to create or update.
*/
export interface Label {
  name: string;
  color: string;
  description: string;
}

/**
Runs the GitHub CLI with arguments and an optional standard input, and
returns the standard output.
*/
export type Gh = (args: string[], input?: string) => string;

/**
What `applySettings` needs; the defaults call GitHub and print to the console.
*/
export interface SettingsOptions {
  /**
  Only show the changes.
  */
  isDryRun?: boolean;
  /**
  The runner of the GitHub CLI.
  */
  run?: Gh;
  /**
  The ruleset file to apply.
  */
  rulesetFile?: string;
  /**
  Prints progress.
  */
  log?: (message: string) => void;
  /**
  Prints a warning.
  */
  warn?: (message: string) => void;
}

export const RULESET_FILE = path.join(
  import.meta.dirname,
  '..',
  '.github',
  'rulesets',
  'protect-default-branch.json',
);

/**
The labels that Renovate (`dependencies`) and the issue workflow (`blocked`,
IW-2) use.
*/
export const LABELS: Label[] = [
  {
    name: 'dependencies',
    color: '0366d6',
    description: 'Updates a dependency',
  },
  {
    name: 'blocked',
    color: 'b60205',
    description: 'Waits for a decision or another change',
  },
];

/**
Squash merges only (BP-3), titled with the pull request title, which
Commitlint checks (CM-9). The commit body lists the commit messages: a pull
request description can have lines longer than CM-5 allows.
*/
export const MERGE_OPTIONS = {
  allow_squash_merge: true,
  allow_merge_commit: false,
  allow_rebase_merge: false,
  allow_auto_merge: true,
  delete_branch_on_merge: true,
  squash_merge_commit_title: 'PR_TITLE',
  squash_merge_commit_message: 'COMMIT_MESSAGES',
};

/**
 * Runs the GitHub CLI without a shell, so that it works on every system.
 * @param args The arguments of `gh`.
 * @param input Text to send on the standard input, such as a JSON body.
 * @returns The standard output.
 */
export function gh(args: string[], input?: string): string {
  const result = spawnSync('gh', args, {
    encoding: 'utf8',
    ...(input !== undefined && { input }),
  });
  if (result.error !== undefined) {
    throw new Error(
      `Cannot run the GitHub CLI (gh): ${result.error.message}. Install it from https://cli.github.com.`,
    );
  }
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || `gh ${args.join(' ')} failed.`);
  }
  return result.stdout.trim();
}

/**
 * Runs the GitHub CLI and parses its JSON output.
 * @param run The runner of the GitHub CLI.
 * @param args The arguments of `gh`.
 * @returns The parsed output.
 */
function ghJson<T>(run: Gh, args: string[]): T {
  return JSON.parse(run(args)) as T;
}

/**
 * Finds the ruleset to update: the one with the name of the ruleset file, or
 * else one that already targets the default branch, so that the repository
 * keeps a single ruleset (BP-1).
 * @param run The runner of the GitHub CLI.
 * @param repo The repository, as `owner/name`.
 * @param name The name of the ruleset in the file.
 * @returns The ruleset, or undefined when there is none.
 */
export function findRuleset(
  run: Gh,
  repo: string,
  name: string,
): Ruleset | undefined {
  const rulesets = ghJson<Ruleset[]>(run, ['api', `repos/${repo}/rulesets`]);
  const byName = rulesets.find(
    (ruleset) => ruleset.name.toLowerCase() === name.toLowerCase(),
  );
  return byName === undefined
    ? rulesets
        .map((ruleset) =>
          ghJson<Ruleset>(run, ['api', `repos/${repo}/rulesets/${ruleset.id}`]),
        )
        .find(
          (ruleset) =>
            ruleset.target === 'branch' &&
            ruleset.conditions?.ref_name?.include?.includes(
              '~DEFAULT_BRANCH',
            ) === true,
        )
    : byName;
}

/**
 * Applies the settings to the repository of the current folder.
 * @param options What to apply and how; see {@link SettingsOptions}.
 */
export function applySettings(options: SettingsOptions = {}): void {
  const {
    isDryRun = false,
    run = gh,
    rulesetFile = RULESET_FILE,
    log = console.log,
    warn = console.warn,
  } = options;
  const repo = run([
    'repo',
    'view',
    '--json',
    'nameWithOwner',
    '--jq',
    '.nameWithOwner',
  ]);
  const permission = run([
    'repo',
    'view',
    '--json',
    'viewerPermission',
    '--jq',
    '.viewerPermission',
  ]);
  if (permission !== 'ADMIN') {
    throw new Error(`You need admin access to ${repo}, not ${permission}.`);
  }
  const prefix = isDryRun ? 'Would apply' : 'Applying';

  log(`${prefix} the merge options to ${repo}`);
  if (!isDryRun) {
    run(
      ['api', '--method', 'PATCH', `repos/${repo}`, '--silent', '--input', '-'],
      JSON.stringify(MERGE_OPTIONS),
    );
  }

  for (const label of LABELS) {
    log(`${prefix} the label ${label.name}`);
    if (!isDryRun) {
      run([
        'label',
        'create',
        label.name,
        '--repo',
        repo,
        '--force',
        '--color',
        label.color,
        '--description',
        label.description,
      ]);
    }
  }

  const rulesetText = readFileSync(rulesetFile, 'utf8');
  const { name } = JSON.parse(rulesetText) as { name: string };
  let existing: Ruleset | undefined;
  try {
    existing = findRuleset(run, repo, name);
  } catch (error) {
    // GitHub answers 403 to the ruleset API on a private repository of a
    // free plan. Keep the other settings instead of stopping halfway.
    if ((error as Error).message.includes('Upgrade to GitHub Pro')) {
      warn(
        `Skipped the ruleset: the plan of ${repo} does not allow rulesets on a private repository.`,
      );
      return;
    }
    throw error;
  }

  log(
    existing === undefined
      ? `${prefix} the ruleset "${name}":`
      : `${prefix} the ruleset "${name}" over ${existing.id} ("${existing.name}"):`,
  );
  if (isDryRun) {
    log(rulesetText);
    return;
  }
  run(
    existing === undefined
      ? [
          'api',
          '--method',
          'POST',
          `repos/${repo}/rulesets`,
          '--silent',
          '--input',
          '-',
        ]
      : [
          'api',
          '--method',
          'PUT',
          `repos/${repo}/rulesets/${existing.id}`,
          '--silent',
          '--input',
          '-',
        ],
    rulesetText,
  );

  const branch = run([
    'repo',
    'view',
    '--json',
    'defaultBranchRef',
    '--jq',
    '.defaultBranchRef.name',
  ]);
  log(`Done. The rules on ${branch}:`);
  log(
    run(['api', `repos/${repo}/rules/branches/${branch}`, '--jq', '.[].type']),
  );
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: { 'dry-run': { type: 'boolean', default: false } },
  });
  try {
    process.chdir(path.join(import.meta.dirname, '..'));
    applySettings({ isDryRun: values['dry-run'] });
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  }
}
