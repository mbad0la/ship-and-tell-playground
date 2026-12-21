# ship-and-tell-playground

A small consumer repo for [Ship-and-Tell](https://github.com/mbad0la/Ship-and-Tell), the Jira app that creates
tickets from the code a team pushes.

This repo uses Ship-and-Tell's AI-usage commit hook (`tools/ai-trailers/prepare-commit-msg`), so every commit made
with an AI coding agent carries trailers like:

```
AI-Model: claude-sonnet-5-5
AI-Tokens: 184000
AI-Cost: 1.42
AI-Turns: 23
```

Because it depends on that hook and its trailer format, a change shipped in Ship-and-Tell needs testing here too.
Ship-and-Tell models that dependency in Atlassian Home and adds a test ticket in this repo's Jira project that
blocks the upstream ticket until the test is done.

## Install the hook

```sh
curl -fsSL https://raw.githubusercontent.com/mbad0la/Ship-and-Tell/main/tools/ai-trailers/prepare-commit-msg \
  -o .git/hooks/prepare-commit-msg && chmod +x .git/hooks/prepare-commit-msg
```

## Approval

Changes here are merged only after a PM accepts the linked Jira ticket. Until then the PR's
`review/approval` check stays pending, so nothing ships without product sign-off.
