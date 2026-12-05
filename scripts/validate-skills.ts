/**
 * @file Validates every skill in skills/ with skills-ref, the reference
 * validator of the Agent Skills specification.
 *
 * It needs uv: `uv run` installs skills-ref from uv.lock the first time.
 */

import { spawnSync } from 'node:child_process';
import { globSync } from 'node:fs';

const skills = globSync('skills/*/SKILL.md').map((file) =>
  file.replaceAll('\\', '/').replace(/\/SKILL\.md$/, ''),
);
let failed = 0;

for (const skill of skills) {
  const result = spawnSync(
    'uv',
    ['run', '--frozen', '--quiet', 'skills-ref', 'validate', skill],
    { encoding: 'utf8' },
  );
  if (result.error) {
    console.error(`Cannot run uv: ${result.error.message}. Install uv first.`);
    process.exit(1);
  }
  if (result.status === 0) {
    continue;
  }

  failed += 1;
  process.stderr.write(result.stderr);
}

if (failed > 0) {
  console.error(`${failed} of ${skills.length} skills are not valid.`);
  process.exitCode = 1;
} else {
  console.log(`Validated ${skills.length} skills with skills-ref.`);
}
