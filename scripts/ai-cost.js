#!/usr/bin/env node
/**
 * Total the AI usage recorded in commit trailers.
 *
 * Ship-and-Tell's commit hook appends trailers like these to the last paragraph of a commit message:
 *
 *   AI-Model: claude-sonnet-5-5
 *   AI-Tokens: 184000
 *   AI-Cost: 1.42
 *   AI-Turns: 23
 *
 * This script reads them back and prints totals per model. It relies on that exact format, so a
 * change to the trailers upstream has to be tested here.
 *
 * Usage: node scripts/ai-cost.js [revision range]   (default: HEAD, i.e. all history)
 *   node scripts/ai-cost.js main..my-branch
 */
const { execFileSync } = require('node:child_process');

const range = process.argv[2] || 'HEAD';
// %x00 separates commits, since messages can contain any other character.
const log = execFileSync('git', ['log', '--format=%B%x00', range], { encoding: 'utf8' });
const messages = log.split('\0').map((message) => message.trim()).filter(Boolean);

/** Trailers live in the last paragraph, one `Key: value` per line. */
const parseTrailers = (message) => {
  const paragraphs = message.split(/\n\s*\n/);
  const trailers = {};
  for (const line of paragraphs[paragraphs.length - 1].split('\n')) {
    const match = line.match(/^(AI-[A-Za-z]+):\s*(.+)$/i);
    if (match) trailers[match[1].toLowerCase()] = match[2].trim();
  }
  return trailers;
};

const totals = new Map();
let untracked = 0;

for (const message of messages) {
  const trailers = parseTrailers(message);
  if (!('ai-cost' in trailers || 'ai-tokens' in trailers)) {
    untracked += 1;
    continue;
  }
  const model = trailers['ai-model'] || 'unknown';
  const row = totals.get(model) || { commits: 0, tokens: 0, cost: 0, turns: 0 };
  row.commits += 1;
  // Ignore values that don't parse rather than turning the total into NaN.
  for (const field of ['tokens', 'cost', 'turns']) {
    const value = Number(trailers[`ai-${field}`]);
    if (Number.isFinite(value)) row[field] += value;
  }
  totals.set(model, row);
}

const rows = [...totals].map(([model, row]) => ({ model, ...row, cost: Number(row.cost.toFixed(2)) }));
if (rows.length > 0) {
  const sum = rows.reduce((all, row) => ({
    commits: all.commits + row.commits, tokens: all.tokens + row.tokens, cost: all.cost + row.cost, turns: all.turns + row.turns,
  }), { commits: 0, tokens: 0, cost: 0, turns: 0 });
  rows.push({ model: 'TOTAL', ...sum, cost: Number(sum.cost.toFixed(2)) });
  console.table(rows);
} else {
  console.log('No commits with AI usage trailers.');
}
console.log(`${messages.length} commits read, ${untracked} without AI usage trailers.`);
