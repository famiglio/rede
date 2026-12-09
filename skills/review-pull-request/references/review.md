# Review a Pull Request

Read this when you review someone else's pull request, or an agent's.

1. **Read the description and the diff:** `gh pr view <N>` and `gh pr diff <N>`.
2. **Look for substance** (PR-5): wrong behavior, missed edge cases, security problems, broken public contracts, and missing tests. Leave formatting to the tools.
3. **Label each comment** with [Conventional Comments](https://conventionalcomments.org/) (PR-7):

   | Label                        | Blocks the merge?   |
   | ---------------------------- | ------------------- |
   | `issue (blocking):`          | Yes                 |
   | `question:`                  | Until it's answered |
   | `suggestion (non-blocking):` | No                  |
   | `nitpick (non-blocking):`    | No                  |
   | `praise:`                    | No                  |

   ```text
   issue (blocking): An empty list reaches `parse()` here, and it throws.
   suggestion (non-blocking): Extract this check, which repeats in three places.
   ```

4. **Review agents' changes as strictly as people's** (PR-6).
5. **Resolve a thread** only when the problem is fixed, or when the reviewer agrees (PR-8).
