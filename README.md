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

## AI cost report

`scripts/ai-cost.js` reads those trailers back from git history and totals commits, tokens, cost and turns per model.
It depends on the trailer format above, which is why an upstream change to it must be tested here.

```sh
node scripts/ai-cost.js                 # all history
node scripts/ai-cost.js main..my-branch # one branch's work
```
