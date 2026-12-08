/**
 * @file Tests for apply-repository-settings.ts. A fake GitHub CLI answers the
 * read calls and records the write calls, so no test reaches GitHub. The last
 * tests check the ruleset file against the workflows of this repository.
 */

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import { parse } from 'yaml';

import {
  applySettings,
  type Gh,
  LABELS,
  MERGE_OPTIONS,
  type Ruleset,
  RULESET_FILE,
} from './apply-repository-settings.ts';

const REPO = 'famiglio/example';
const RULESET_TEXT = readFileSync(RULESET_FILE, 'utf8');
const RULESET = JSON.parse(RULESET_TEXT) as {
  name: string;
  rules: {
    type: string;
    parameters?: {
      allowed_merge_methods?: string[];
      required_status_checks?: { context: string }[];
    };
  }[];
};

/**
A call to the fake GitHub CLI.
*/
interface Call {
  args: string[];
  input: string | undefined;
}

/**
How the fake repository looks.
*/
interface FakeRepository {
  permission?: string;
  rulesets?: Ruleset[];
  rulesetsError?: string;
}

/**
 * Makes a fake GitHub CLI for one repository.
 * @param repository How the repository looks.
 * @returns The runner, the calls it received, and the printed lines.
 */
function fakeGitHub(repository: FakeRepository = {}): {
  run: Gh;
  calls: Call[];
  logs: string[];
  warnings: string[];
} {
  const { permission = 'ADMIN', rulesets = [], rulesetsError } = repository;
  const calls: Call[] = [];
  const run: Gh = (args, input) => {
    calls.push({ args, input });
    const joined = args.join(' ');
    if (joined.includes('nameWithOwner')) return REPO;
    if (joined.includes('viewerPermission')) return permission;
    if (joined.includes('defaultBranchRef')) return 'main';
    if (joined === `api repos/${REPO}/rulesets`) {
      if (rulesetsError !== undefined) throw new Error(rulesetsError);
      return JSON.stringify(rulesets.map(({ id, name }) => ({ id, name })));
    }
    const detail = /^api repos\/[^/]+\/[^/]+\/rulesets\/(\d+)$/.exec(joined);
    if (detail !== null) {
      return JSON.stringify(
        rulesets.find((ruleset) => ruleset.id === Number(detail[1])),
      );
    }
    if (joined.startsWith(`api repos/${REPO}/rules/branches/main`)) {
      return 'deletion\nnon_fast_forward';
    }
    return '';
  };
  return { run, calls, logs: [], warnings: [] };
}

/**
 * Runs applySettings against a fake repository.
 * @param repository How the repository looks.
 * @param isDryRun Whether to only show the changes.
 * @returns The calls and the printed lines.
 */
function apply(
  repository: FakeRepository = {},
  isDryRun = false,
): ReturnType<typeof fakeGitHub> {
  const github = fakeGitHub(repository);
  applySettings({
    isDryRun,
    run: github.run,
    log: (message) => {
      github.logs.push(message);
    },
    warn: (message) => {
      github.warnings.push(message);
    },
  });
  return github;
}

/**
 * Lists the calls that change the repository.
 * @param calls The calls to the fake GitHub CLI.
 * @returns The calls that write.
 */
function writes(calls: Call[]): Call[] {
  return calls.filter(
    ({ args }) =>
      args[0] === 'label' ||
      (args.includes('--method') && !args.includes('GET')),
  );
}

/**
 * Finds the call that writes the ruleset.
 * @param calls The calls to the fake GitHub CLI.
 * @returns The method and the endpoint of the call, and its body.
 */
function rulesetWrite(calls: Call[]): {
  method: string;
  endpoint: string;
  input: string | undefined;
} {
  const call = writes(calls).find(({ args }) =>
    args.some((argument) => argument.includes('/rulesets')),
  );
  assert.ok(call, 'The ruleset was not written.');
  const index = call.args.indexOf('--method');
  return {
    method: call.args[index + 1] ?? '',
    endpoint: call.args[index + 2] ?? '',
    input: call.input,
  };
}

/**
 * Makes a ruleset as the GitHub API returns it.
 * @param id A number that GitHub gives each ruleset.
 * @param name The name shown in the repository settings.
 * @param include The ref patterns it targets, such as `~DEFAULT_BRANCH`.
 * @returns An object with the fields that findRuleset reads.
 */
function ruleset(id: number, name: string, include: string[]): Ruleset {
  return { id, name, target: 'branch', conditions: { ref_name: { include } } };
}

describe('applySettings', () => {
  it('refuses without admin access, and changes nothing', () => {
    const github = fakeGitHub({ permission: 'WRITE' });
    assert.throws(
      () => {
        applySettings({ run: github.run, log: () => {}, warn: () => {} });
      },
      { message: `You need admin access to ${REPO}, not WRITE.` },
    );
    assert.deepEqual(writes(github.calls), []);
  });

  it('changes nothing on a dry run, and shows the ruleset (BP-8)', () => {
    const { calls, logs } = apply({}, true);
    assert.deepEqual(writes(calls), []);
    assert.ok(logs.includes(RULESET_TEXT));
    assert.ok(logs.every((line) => !line.startsWith('Applying')));
  });

  it('allows only squash merges, titled with the pull request (BP-3)', () => {
    const { calls } = apply();
    const patch = writes(calls).find(({ args }) => args.includes('PATCH'));
    assert.ok(patch);
    assert.ok(patch.args.includes(`repos/${REPO}`));
    assert.deepEqual(JSON.parse(patch.input ?? ''), MERGE_OPTIONS);
    assert.equal(MERGE_OPTIONS.allow_squash_merge, true);
    assert.equal(MERGE_OPTIONS.allow_merge_commit, false);
    assert.equal(MERGE_OPTIONS.allow_rebase_merge, false);
    assert.equal(MERGE_OPTIONS.squash_merge_commit_title, 'PR_TITLE');
  });

  it('creates or updates every label', () => {
    const { calls } = apply();
    const labels = writes(calls).filter(({ args }) => args[0] === 'label');
    assert.deepEqual(
      labels.map(({ args }) => args[2]),
      LABELS.map((label) => label.name),
    );
    for (const { args } of labels) {
      assert.ok(args.includes('--force'));
      assert.ok(args.includes(REPO));
    }
  });

  it('creates the ruleset when the repository has none', () => {
    const { calls, logs } = apply();
    assert.deepEqual(rulesetWrite(calls), {
      method: 'POST',
      endpoint: `repos/${REPO}/rulesets`,
      input: RULESET_TEXT,
    });
    assert.ok(logs.some((line) => line.startsWith('Done.')));
  });

  it('updates the ruleset with the same name, ignoring case (BP-1)', () => {
    const { calls } = apply({
      rulesets: [
        ruleset(7, 'Protect tags', ['refs/tags/*']),
        ruleset(42, RULESET.name.toUpperCase(), ['~DEFAULT_BRANCH']),
      ],
    });
    assert.deepEqual(rulesetWrite(calls), {
      method: 'PUT',
      endpoint: `repos/${REPO}/rulesets/42`,
      input: RULESET_TEXT,
    });
  });

  it('updates a ruleset with another name that targets the default branch (BP-1)', () => {
    const { calls } = apply({
      rulesets: [
        ruleset(7, 'Protect release branches', ['refs/heads/release/*']),
        ruleset(9, 'protect default branch', ['~DEFAULT_BRANCH']),
      ],
    });
    assert.equal(rulesetWrite(calls).endpoint, `repos/${REPO}/rulesets/9`);
  });

  it('creates a ruleset when none targets the default branch', () => {
    const { calls } = apply({
      rulesets: [ruleset(7, 'Protect tags', ['refs/tags/*'])],
    });
    assert.equal(rulesetWrite(calls).method, 'POST');
  });

  it('skips the ruleset on a private repository of a free plan, after the other settings', () => {
    const { calls, warnings } = apply({
      rulesetsError:
        'HTTP 403: Upgrade to GitHub Pro or make this repository public.',
    });
    assert.equal(warnings.length, 1);
    assert.match(warnings[0] ?? '', /Skipped the ruleset/);
    assert.ok(writes(calls).some(({ args }) => args.includes('PATCH')));
    assert.ok(
      writes(calls).every(({ args }) =>
        args.every((argument) => !argument.includes('/rulesets')),
      ),
    );
  });

  it('reports any other error of the ruleset API', () => {
    const github = fakeGitHub({ rulesetsError: 'HTTP 500: Server Error' });
    assert.throws(
      () => {
        applySettings({ run: github.run, log: () => {}, warn: () => {} });
      },
      { message: 'HTTP 500: Server Error' },
    );
  });
});

/**
 * Finds a rule of the ruleset file.
 * @param type The rule type, such as `deletion`.
 * @returns The rule, or undefined when the file does not have it.
 */
function rule(type: string): (typeof RULESET.rules)[number] | undefined {
  return RULESET.rules.find((item) => item.type === type);
}

/**
 * Lists the jobs that run on every pull request: those of the workflows that
 * run on `pull_request` without a path filter, and that have no `if`.
 * @returns The job names, as GitHub reports them as checks.
 */
function jobsOnEveryPullRequest(): string[] {
  const directory = path.join(
    import.meta.dirname,
    '..',
    '.github',
    'workflows',
  );
  const files = readdirSync(directory).filter((file) => /\.ya?ml$/.test(file));
  const jobs: string[] = [];
  for (const file of files) {
    const workflow = parse(
      readFileSync(path.join(directory, file), 'utf8'),
    ) as {
      on?: Record<string, Record<string, unknown> | null>;
      jobs?: Record<string, { name?: string; if?: string }>;
    };
    const trigger = workflow.on?.['pull_request'];
    if (
      trigger === undefined ||
      trigger?.['paths'] !== undefined ||
      trigger?.['paths-ignore'] !== undefined
    ) {
      continue;
    }
    const entries = Object.entries(workflow.jobs ?? {});
    for (const [key, job] of entries) {
      if (job.if === undefined) jobs.push(job.name ?? key);
    }
  }
  return jobs;
}

/**
 * Compares two strings, to sort them in a stable order.
 * @param a The first string.
 * @param b The second string.
 * @returns A negative number, zero or a positive number.
 */
function byText(a: string, b: string): number {
  return a.localeCompare(b);
}

describe('the ruleset file', () => {
  it('forbids deletion and force-pushes, and allows only squash (BP-2, BP-3)', () => {
    assert.ok(rule('deletion'));
    assert.ok(rule('non_fast_forward'));
    assert.deepEqual(rule('pull_request')?.parameters?.allowed_merge_methods, [
      'squash',
    ]);
  });

  it('requires exactly the jobs that run on every pull request (BP-4, BP-5)', () => {
    const jobs = jobsOnEveryPullRequest();
    const required = (
      rule('required_status_checks')?.parameters?.required_status_checks ?? []
    ).map((check) => check.context);
    assert.ok(jobs.length > 0);
    assert.deepEqual(required.toSorted(byText), jobs.toSorted(byText));
  });
});
