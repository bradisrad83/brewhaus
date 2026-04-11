Review the staged changes and recent commit history, then write a commit message.

1. Run `git diff --staged` to see what's staged
2. Run `git status` to confirm what files are included
3. Run `git log --oneline -5` to match the tone and style of recent commits

Then write a commit message following these rules:
- First line: 50 chars or less, imperative mood ("Add", "Fix", "Update" — not "Added" or "Adds")
- If the change needs more explanation, add a blank line then a short body (wrap at 72 chars)
- No period at the end of the subject line
- Be specific — name the file, feature, or behavior that changed

Output only the commit message, formatted in a code block so it's easy to copy.

Do not run the commit automatically — just provide the message.
