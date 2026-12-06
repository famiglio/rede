---
description: Deliver a change as atomic commits with checked messages, self-review it, and open a pull request that a person can merge.
skills:
  - commit-change
  - writing-commit-messages
  - review-with-coderabbit
  - review-pull-request
---

# Ship a change

Ship the change on this branch.

1. Split the uncommitted work into atomic commits with the `commit-change` skill, and write each message with the `writing-commit-messages` skill.
2. Run an AI review with the `review-with-coderabbit` skill, and fix the findings that are real.
3. Self-review the diff, and write the pull request description with the `review-pull-request` skill.
4. Open the pull request as a draft, and mark it ready when the checks pass.

Never merge the pull request. When you finish, give me its link and the state of its checks.
