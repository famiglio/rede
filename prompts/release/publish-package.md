---
description: Check the contents and metadata of a package, then publish it to npm, JSR, or PyPI from CI with provenance.
argument-hint: '<package> <npm|jsr|pypi>'
skills:
  - publish-to-npm
  - publish-to-jsr
  - publish-to-pypi
  - create-github-workflow
  - secure-github-actions
---

# Publish a package

Make `<package>` ready to publish to `<npm | JSR | PyPI>`.

1. Check the metadata and the contents of the package with the `publish-to-npm`, `publish-to-jsr`, or `publish-to-pypi` skill. Show me the list of files in the package.
2. Add a workflow that publishes from CI with trusted publishing and provenance, with the `create-github-workflow` skill, and check it with the `secure-github-actions` skill.
3. Do a dry run, and show me its output.

Do not publish. Tell me the settings that I must change on the registry, and the command or tag that starts the first release.
