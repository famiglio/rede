/**
 * @file Cross-platform script to validate the CodeRabbit configuration file.
 * Checks whether the CodeRabbit CLI is installed in the system PATH before running validation.
 */

import { execSync } from 'node:child_process';

/**
 * Checks if a CLI command is installed and available in the system PATH.
 *
 * @param {string} command - The name of the executable to check (e.g., `'coderabbit'`).
 * @returns {boolean} `true` if the command responds to `--version`, otherwise `false`.
 */
function isCommandAvailable(command: string): boolean {
  try {
    execSync(`${command} --version`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates the `.coderabbit.yaml` configuration file using the CodeRabbit CLI.
 * Logs a warning and exits gracefully if the CLI is not installed on the system.
 *
 * @returns {void}
 */
function validateCodeRabbitConfig(): void {
  if (!isCommandAvailable('coderabbit')) {
    console.warn(
      '⚠️ CodeRabbit CLI not found. Please install it or skip this check.',
    );
    // Change to process.exit(1) if you want to make the CLI mandatory
    process.exit(0);
  }

  try {
    execSync('coderabbit config validate', { stdio: 'inherit' });
  } catch (error: unknown) {
    const exitCode =
      typeof error === 'object' &&
      error !== null &&
      'status' in error &&
      typeof error.status === 'number'
        ? error.status
        : 1;

    process.exit(exitCode);
  }
}

validateCodeRabbitConfig();
