/**
 * @file Adopts Famiglio standards in a project, as the ai-agents standard
 * says: copies each chosen standard unchanged to `docs/standards/`, with its
 * links pointed to the rede release (AG-7), lists the adopted standards in
 * `docs/standards/README.md`, and writes the "Always" section of `AGENTS.md`
 * with their `must` and `must not` requirements (AG-3). Self-contained, so
 * the adopt-famiglio skill can ship it alone.
 *
 * Usage, from the project root:
 * `node adopt-standards.ts --from <rede>/standards --version <x.y.z> [--repository famiglio/rede] [--to docs/standards] [--agents AGENTS.md] <id>...`.
 * With no id, it only rewrites the list and the "Always" section from the
 * standards already in `--to`. It needs Node.js 24.2 or later.
 */

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

/**
What to adopt, and where.
*/
export interface AdoptOptions {
  /**
  The `standards/` folder of the rede release to copy from.
  */
  from: string;
  /**
  The rede version, such as `0.4.0`. Links point to its tag, `v0.4.0`.
  */
  version: string;
  /**
  The GitHub repository of rede. Default `famiglio/rede`.
  */
  repository?: string;
  /**
  The folder of the adopted standards, relative to the root. Default
  `docs/standards`.
  */
  to?: string;
  /**
  The agents file, relative to the root. Default `AGENTS.md`.
  */
  agents?: string;
}

/**
The facts of an adopted standard that the list and the "Always" section use.
*/
interface Adopted {
  id: string;
  title: string;
  summary: string;
  always: string[];
}

const LINK = /\[([^\]]*)\]\(([^)\s]+)\)/g;
// A link, or a code span: whichever starts first wins, so a link may hold
// code in its label, and a code span may hold a link that stays unchanged.
const LINK_OR_CODE = /\[([^\]]*)\]\(([^)\s]+)\)|(`+)[\s\S]*?\3/g;
// The opening or closing line of a fenced code block, with its marker.
const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const ALWAYS_START = '<!-- famiglio:always:start -->';
const ALWAYS_END = '<!-- famiglio:always:end -->';
const LIST_START = '<!-- famiglio:standards:start -->';
const LIST_END = '<!-- famiglio:standards:end -->';
const MUST = /^- \*\*[A-Z][A-Z0-9]*-\d+\*\* \(must(?: not)?\)/;

/**
 * Points one link to the rede release, unless it is absolute, an anchor, or
 * a link to an adopted standard, which stays relative.
 * @param link The Markdown link, as the standard writes it.
 * @param label The text of the link.
 * @param target Where the link points, relative to `standards/`.
 * @param adopted The ids of every adopted standard.
 * @param base The URL of the release.
 * @returns The link, rewritten or unchanged.
 */
function rewriteLink(
  link: string,
  label: string,
  target: string,
  adopted: Set<string>,
  base: string,
): string {
  if (/^(?:[a-z]+:|#)/.test(target)) return link;
  const [file = '', anchor] = target.split('#', 2);
  const resolved = path.posix.normalize(path.posix.join('standards', file));
  const id = /^standards\/([a-z0-9-]+)\.md$/.exec(resolved)?.[1];
  if (id !== undefined && adopted.has(id)) return link;
  const hash = anchor === undefined ? '' : `#${anchor}`;
  return `[${label}](${base}/${resolved}${hash})`;
}

/**
 * Points the relative links of a standard to the rede release, except the
 * links to other adopted standards, which stay relative. Fenced code blocks
 * and inline code are copied unchanged (AG-7): their links are examples.
 * @param text The standard.
 * @param adopted The ids of every adopted standard.
 * @param base The URL of the release, such as `https://github.com/famiglio/rede/blob/v0.4.0`.
 * @returns The standard with its links rewritten.
 */
export function rewriteLinks(
  text: string,
  adopted: Set<string>,
  base: string,
): string {
  const parts: string[] = [];
  let prose: string[] = [];
  let fence: string | undefined;
  const flush = (): void => {
    if (prose.length === 0) return;
    parts.push(
      prose
        .join('\n')
        .replaceAll(
          LINK_OR_CODE,
          (match: string, label?: string, target?: string) =>
            label === undefined || target === undefined
              ? match
              : rewriteLink(match, label, target, adopted, base),
        ),
    );
    prose = [];
  };
  for (const line of text.split('\n')) {
    const marker = FENCE.exec(line)?.[1];
    if (fence === undefined) {
      if (marker === undefined) {
        prose.push(line);
        continue;
      }
      flush();
      fence = marker;
    } else if (
      marker?.startsWith(fence[0] ?? '') === true &&
      marker.length >= fence.length &&
      line.trim() === marker
    ) {
      fence = undefined;
    }
    parts.push(line);
  }
  flush();
  return parts.join('\n');
}

/**
 * Reads the title, the summary and the `must` requirements of a standard.
 * @param id The id of the standard.
 * @param text The standard.
 * @returns The facts that the list and the "Always" section use.
 */
export function readAdopted(id: string, text: string): Adopted {
  const field = (name: string): string =>
    new RegExp(`^${name}: (.+)$`, 'm').exec(text)?.[1]?.trim() ?? id;
  const always: string[] = [];
  let current: string | undefined;
  let isInRequirements = false;
  let isInCode = false;
  const finish = (): void => {
    if (current !== undefined) always.push(current);
    current = undefined;
  };
  for (const line of text.split('\n')) {
    if (/^\s*(?:`{3,}|~{3,})/.test(line)) {
      isInCode = !isInCode;
      finish();
    } else if (isInCode) {
      // Requirement-like lines in code blocks are examples.
    } else if (line.startsWith('## ')) {
      finish();
      isInRequirements = line.slice(3).trim() === 'Requirements';
    } else if (isInRequirements && MUST.test(line)) {
      finish();
      current = line;
    } else if (current !== undefined && /^\s+\S/.test(line)) {
      current += ` ${line.trim()}`;
    } else {
      finish();
    }
  }
  finish();
  return {
    id,
    title: field('title'),
    summary: field('summary'),
    always: always.map((item) => item.replaceAll(LINK, '$1')),
  };
}

/**
 * Replaces the text between two markers, or appends it with a heading when
 * the markers are missing.
 * @param text The file, or an empty string when it does not exist.
 * @param start The start marker.
 * @param end The end marker.
 * @param body The new text between the markers.
 * @param heading The heading to add before the markers when they are missing.
 * @returns The new file.
 */
export function replaceBetween(
  text: string,
  start: string,
  end: string,
  body: string,
  heading: string,
): string {
  const block = `${start}\n\n${body}\n\n${end}`;
  const from = text.indexOf(start);
  const to = text.indexOf(end, from);
  if (from !== -1 && to !== -1) {
    return text.slice(0, from) + block + text.slice(to + end.length);
  }
  const before = text.trimEnd();
  return `${before === '' ? '' : `${before}\n\n`}${heading}\n\n${block}\n`;
}

/**
 * Writes the "Always" section: the `must` and `must not` requirements of
 * every adopted standard, by standard, with its local departures.
 * @param standards The adopted standards.
 * @param to The folder of the adopted standards, relative to the root.
 * @param agents The agents file, relative to the root.
 * @param root The root that paths are relative to.
 * @returns The text between the markers.
 */
function alwaysSection(
  standards: Adopted[],
  to: string,
  agents: string,
  root: string,
): string {
  const parts = [
    `The standards are in [\`${to}/\`](${to}/README.md). Follow these requirements in every change; the others are in the standards.`,
  ];
  for (const standard of standards) {
    if (standard.always.length === 0) continue;
    parts.push(`### ${standard.title}`, standard.always.join('\n'));
    const local = `${to}/${standard.id}.local.md`;
    if (!existsSync(path.join(root, local))) continue;
    const fromAgents = path.posix.relative(path.posix.dirname(agents), local);
    parts.push(
      `Departures of this project: [${standard.id}.local.md](${fromAgents}).`,
    );
  }
  return parts.join('\n\n');
}

/**
 * Adopts the standards: copies them, then rewrites the list and the "Always"
 * section from every standard in the target folder.
 * @param root The project root.
 * @param ids The ids of the standards to copy. Empty to only rewrite.
 * @param options Where to copy from and to, and the rede version.
 * @returns The files that were written, relative to the root.
 */
export function adoptStandards(
  root: string,
  ids: string[],
  options: AdoptOptions,
): string[] {
  const to = options.to ?? 'docs/standards';
  const agents = options.agents ?? 'AGENTS.md';
  const base = `https://github.com/${options.repository ?? 'famiglio/rede'}/blob/v${options.version}`;
  const target = path.join(root, to);
  mkdirSync(target, { recursive: true });
  const written: string[] = [];

  const present = readdirSync(target)
    .filter((entry) => entry.endsWith('.md') && !entry.endsWith('.local.md'))
    .filter((entry) => entry !== 'README.md')
    .map((entry) => path.basename(entry, '.md'));
  const adoptedIds = new Set([...present, ...ids]);
  for (const id of ids) {
    const source = path.join(options.from, `${id}.md`);
    if (!existsSync(source)) {
      throw new Error(
        `The standard "${id}" does not exist in ${options.from}.`,
      );
    }
    const text = rewriteLinks(readFileSync(source, 'utf8'), adoptedIds, base);
    writeFileSync(path.join(target, `${id}.md`), text);
    written.push(`${to}/${id}.md`);
  }

  const readme = path.join(target, 'README.md');
  const oldReadme = existsSync(readme) ? readFileSync(readme, 'utf8') : '';
  const legacyVersion = /Adopted from \[rede ([0-9][0-9A-Za-z.+-]*)\]/.exec(
    oldReadme,
  )?.[1];
  const adoptedVersions = new Map<string, string>();
  if (legacyVersion !== undefined) {
    for (const id of present) adoptedVersions.set(id, legacyVersion);
  }
  for (const match of oldReadme.matchAll(
    /\]\(([^)]+)\.md\).*rede v([0-9][0-9A-Za-z.+-]*)/g,
  )) {
    if (match[1] !== undefined && match[2] !== undefined) {
      adoptedVersions.set(match[1], match[2]);
    }
  }
  for (const id of ids) adoptedVersions.set(id, options.version);

  const standards = [...adoptedIds]
    .toSorted((a, b) => a.localeCompare(b))
    .map((id) =>
      readAdopted(id, readFileSync(path.join(target, `${id}.md`), 'utf8')),
    );

  const list = [
    'Never edit these copies: record a departure in `<id>.local.md`, or in an ADR (AG-8).',
    standards
      .map((standard) => {
        const version = adoptedVersions.get(standard.id) ?? options.version;
        return `- [${standard.title}](${standard.id}.md): ${standard.summary} (rede v${version})`;
      })
      .join('\n'),
  ].join('\n\n');
  writeFileSync(
    readme,
    replaceBetween(
      existsSync(readme) ? readFileSync(readme, 'utf8') : '# Standards\n',
      LIST_START,
      LIST_END,
      list,
      '## Adopted standards',
    ),
  );
  written.push(`${to}/README.md`);

  const agentsFile = path.join(root, agents);
  writeFileSync(
    agentsFile,
    replaceBetween(
      existsSync(agentsFile)
        ? readFileSync(agentsFile, 'utf8')
        : '# AGENTS.md\n',
      ALWAYS_START,
      ALWAYS_END,
      alwaysSection(standards, to, agents, root),
      '## Always',
    ),
  );
  written.push(agents);
  return written;
}

/**
 * Runs the adoption from the command line, and prints the files it wrote.
 * @param args The command-line arguments: `--from`, `--version`,
 * `--repository`, `--to`, `--agents`, and the ids of the standards.
 */
export function main(args: string[] = process.argv.slice(2)): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      from: { type: 'string' },
      version: { type: 'string' },
      repository: { type: 'string', default: 'famiglio/rede' },
      to: { type: 'string', default: 'docs/standards' },
      agents: { type: 'string', default: 'AGENTS.md' },
    },
  });
  if (values.from === undefined || values.version === undefined) {
    console.error('Give --from <rede>/standards and --version <x.y.z>.');
    process.exitCode = 1;
    return;
  }
  const written = adoptStandards(process.cwd(), positionals, {
    ...values,
    from: values.from,
    version: values.version,
  });
  for (const file of written) console.log(`Wrote ${file}`);
}

if (import.meta.main) main();
