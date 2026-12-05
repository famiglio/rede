# Review the Branch

Read this when the work is committed, the project's checks pass, and you are about to mark the pull request as ready.

1. **Check the cost before you start:**

   ```bash
   coderabbit usage --agent
   ```

   If `includedReviews.remaining` is `0`, or `billingPeriod.usageBillingStatus` is not `inactive`, the review can cost money, even without `--use-credits`. Ask the user first.

2. **Run the review of the whole branch,** when the work is committed and the project's checks pass:

   ```bash
   coderabbit review --agent --base main --gate major
   ```

   `--gate` reviews the whole diff again, instead of only the changes since the last local review, and sets the exit code:

   | Exit code | Meaning                                                    |
   | --------- | ---------------------------------------------------------- |
   | `0`       | The review finished, with no `major` or `critical` finding |
   | `2`       | At least one `major` or `critical` finding                 |
   | `1`       | The review failed or is incomplete                         |

   A review takes 2 to 15 minutes: run it in the background, and let it finish. Stopping it throws the review away.

   Other scopes: `--base-commit <sha>` for everything after one commit, `--uncommitted` for local edits, `--dir <path>` for one folder.

3. **Read the result** with [results](results.md).
