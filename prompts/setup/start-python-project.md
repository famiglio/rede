---
description: Start a Python project with uv, Ruff, mypy, and pytest, and the same checks as every famiglio project.
argument-hint: '<package-name> <what it does> <python version>'
skills:
  - bootstrap-python-project
  - configure-uv
  - configure-ruff
  - test-with-pytest
  - create-github-workflow
---

# Start a Python project

Start a Python project in this repository.

- Name: `<package-name>`
- What it does: `<one sentence>`
- Python version: `<3.x>`

Do these steps in order:

1. Create the project with the `bootstrap-python-project` skill, and manage it with the `configure-uv` skill.
2. Set up lint and format with the `configure-ruff` skill.
3. Add a first test with the `test-with-pytest` skill.
4. Add a workflow that runs the checks on every pull request, with the `create-github-workflow` skill.

When you finish, run the checks and tell me the commands to install, check, and test the project.
