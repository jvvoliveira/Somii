# Issue tracker: GitHub

Use GitHub Issues in this repository for public work items. Use the `gh` CLI and keep each issue self-contained with only public requirements and synthetic examples.

## Privacy and authorization

Never copy private specifications, execution plans, restricted links, local paths, or real user data into issues or comments. Remote writes—including creating, editing, commenting on, labeling, or closing issues—require explicit user authorization. Before the first write in a session, confirm the target with `gh repo view --json nameWithOwner`.

## Conventions

- Read an issue with `gh issue view <number>`.
- List issues with `gh issue list --state open`.
- Create an issue with `gh issue create --title "<title>" --body "<body>"` after authorization.
- Use GitHub issue dependencies for blocking relationships when available.
- Keep PRs out of the issue-triage surface.
