# Security policy

## Report a vulnerability

Report a vulnerability privately, through
[GitHub private vulnerability reporting](https://github.com/famiglio/rede-new/security/advisories/new).
Do not open a public issue, pull request or discussion for it.

Include what you can of:

- the affected file, skill or workflow, and the version or commit;
- the steps to reproduce the problem, or a proof of concept;
- what an attacker could do with it.

The maintainers reply in the advisory, agree on a fix with you there, and
credit you in it unless you ask them not to.

## Supported versions

Only the latest release, and `main`, receive security fixes.

## Scope

Rede holds standards, and skills that AI agents run on a person's computer.
In scope are, for example:

- a skill or a script that runs or writes something other than what it says;
- a skill whose text makes an agent leak secrets, or run commands without a
  person's request;
- a GitHub Actions workflow that exposes a token or runs untrusted code;
- a secret committed to the repository.

Out of scope: vulnerabilities in the dependencies that do not affect rede
(report them to the dependency), and the behavior of AI agents themselves.

## If a secret leaks

A secret that was committed, logged or published is revoked and replaced
first, before any clean-up, as the [secrets](standards/secrets.md) standard
says.
