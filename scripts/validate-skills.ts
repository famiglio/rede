#!/usr/bin/env node

/**
 * @file Validates Agent Skill directories against the Agent Skills specification.
 *
 * Usage: `node scripts/validate-skill.ts [file|dir|glob]* [--ignore-pattern <pattern>]`
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { parse as parseYaml } from 'yaml';

/**
 * Walks a directory collecting SKILL.md paths.
 */
function walk(dir: string): string[] {
  const out: string[] = [];
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name === 'SKILL.md') out.push(full);
  }
  return out;
}

/**
 * Collects SKILL.md files from targets.
 */
function collectFiles(targets: string[]): string[] {
  const files: string[] = [];
  for (const t of targets) {
    if (!existsSync(t)) {
      console.error(`Not found: ${t}`);
      process.exit(1);
    }
    const stat = statSync(t);
    if (stat.isDirectory()) files.push(...walk(t));
    else files.push(path.resolve(t));
  }
  return files;
}

/**
 * Validates a single SKILL.md file.
 */
function validateFile(skillFile: string): string[] {
  const errors: string[] = [];
  const fail = (m: string): void => {
    errors.push(m);
  };
  const skillDir = path.dirname(skillFile);
  const parentDir = path.basename(skillDir);
  const content = readFileSync(skillFile, 'utf8');
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    fail('Missing or invalid YAML frontmatter');
    return errors;
  }
  const frontmatter = match[1] ?? '';
  const body = match[2] ?? '';
  let data: Record<string, unknown>;
  try {
    data = parseYaml(frontmatter) as Record<string, unknown>;
  } catch (error) {
    fail(`Invalid YAML frontmatter: ${error}`);
    return errors;
  }
  if (typeof data !== 'object' || data === null) {
    fail('Frontmatter must be a YAML mapping');
    return errors;
  }

  const name = data['name'];
  if (typeof name !== 'string' || name.length === 0) {
    fail('name is required and must be a non-empty string');
  } else {
    if (name.length > 64) fail('name must be at most 64 characters');
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name))
      fail('name must be lowercase alphanumeric with single hyphens');
    if (name !== parentDir)
      fail(`name must match parent directory name (${parentDir})`);
  }

  const description = data['description'];
  if (typeof description !== 'string' || description.trim().length === 0) {
    fail('description is required and must be non-empty');
  } else if (description.length > 1024) {
    fail('description must be at most 1024 characters');
  }

  if (data['license'] !== undefined && typeof data['license'] !== 'string')
    fail('license must be a string');

  if (data['compatibility'] !== undefined) {
    if (typeof data['compatibility'] !== 'string')
      fail('compatibility must be a string');
    else if (
      data['compatibility'].length === 0 ||
      data['compatibility'].length > 500
    )
      fail('compatibility must be 1-500 characters');
  }

  if (data['metadata'] !== undefined) {
    if (
      typeof data['metadata'] !== 'object' ||
      data['metadata'] === null ||
      Array.isArray(data['metadata'])
    ) {
      fail('metadata must be a map of string keys to string values');
    } else {
      const entries = Object.entries(
        data['metadata'] as Record<string, unknown>,
      );
      for (const [k, v] of entries) {
        if (typeof k !== 'string' || typeof v !== 'string')
          fail(`metadata entry "${k}" must be a string value`);
      }
    }
  }

  if (
    data['allowed-tools'] !== undefined &&
    typeof data['allowed-tools'] !== 'string'
  )
    fail('allowed-tools must be a space-separated string');

  const known = new Set([
    'name',
    'description',
    'license',
    'compatibility',
    'metadata',
    'allowed-tools',
  ]);
  for (const key of Object.keys(data)) {
    if (!known.has(key)) fail(`Unknown frontmatter field: ${key}`);
  }

  if (body.split('\n').length > 500)
    fail('SKILL.md body should be under 500 lines');

  return errors;
}

/**
 * Entry point.
 */
function main(): void {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: { 'ignore-pattern': { type: 'string' } },
    allowPositionals: true,
  });
  const ignore = values['ignore-pattern'];
  const targets = positionals.length > 0 ? positionals : ['.'];
  let files = collectFiles(targets);
  if (ignore) {
    files = files.filter((f) => !f.includes(ignore));
  }

  let isFailed = false;
  for (const f of files) {
    const errs = validateFile(f);
    if (errs.length > 0) {
      isFailed = true;
      console.error(`${f}:`);
      for (const e of errs) console.error(`  - ${e}`);
    } else {
      console.log(`OK ${f}`);
    }
  }
  if (isFailed) process.exit(1);
}

main();
