# Security policy

## Report a vulnerability

**Do not open a public issue, pull request or discussion for a vulnerability.** Report it privately in one of these ways:

1. **On GitHub (preferred):** [report a vulnerability](https://github.com/famiglio/rede/security/advisories/new).
2. **By email:** write to <info@dcdavidev.me> with the subject `[SECURITY] rede:` and a short summary.

Include what you can of:

- the affected file, skill or workflow, and the version or commit
- the steps to reproduce the problem, or a proof of concept
- what an attacker could do with it
- a fix, if you have one to suggest

Remove real passwords, tokens and personal data from your examples.

## What happens next

- We acknowledge your report within **3 business days**.
- We share our assessment within **10 business days**.
- We keep you updated while we work on a fix, and agree on a disclosure date with you.
- We publish the fix and a GitHub security advisory. It credits you, unless you ask us not to.

Please give us a reasonable time to release the fix before you disclose the problem.

## Supported versions

Only the latest release and the `main` branch receive security fixes.

## Scope

Rede packages standards, and skills that AI agents run on a person's computer. In scope are, for example:

- a skill or a script that runs or writes something other than what it says
- a skill whose text makes an agent leak secrets, or run commands that the person did not ask for
- a GitHub Actions workflow that exposes a token or runs untrusted code
- a secret committed to the repository

Out of scope are:

- vulnerabilities in dependencies that do not affect rede: report them to the dependency
- the behavior of AI agents themselves: report it to the maker of the agent
