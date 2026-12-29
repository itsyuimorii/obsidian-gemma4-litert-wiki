// A long chat keeps only its most recent turns in the model's window. Compact
// replaces the older ones with a summary the model reads instead; these are
// the parts that decide what is sent, what is unseen, and what is condensed.

import test from 'node:test';
import assert from 'node:assert/strict';
import { compactInput, pickHistory, summaryFor, unseenTurns, type HistoryTurn } from '../src/pure.ts';

const cost = (s: string) => s.length;
const u = (content: string, grounding = 'note:a'): HistoryTurn => ({ role: 'user', content, grounding });
const a = (content: string, grounding = 'note:a'): HistoryTurn => ({ role: 'assistant', content, grounding });
const s = (content: string, grounding = 'note:a'): HistoryTurn => ({ role: 'assistant', content, grounding, summary: true });

test('pickHistory stops at a summary: what came before is carried by it', () => {
  const turns = [u('q1'), a('a1'), s('sum'), u('q2'), a('a2')];
  assert.deepEqual(pickHistory(turns, 'note:a', 1000, cost), [
    { role: 'user', content: 'q2' },
    { role: 'assistant', content: 'a2' },
  ]);
});

test('pickHistory: a summary under another grounding does not cut this one', () => {
  const turns = [u('q1'), a('a1'), s('other', 'vault'), u('q2'), a('a2')];
  assert.equal(pickHistory(turns, 'note:a', 1000, cost).length, 4);
});

test('summaryFor: the latest summary under that grounding', () => {
  const turns = [s('old'), u('q'), a('x'), s('new'), s('vault one', 'vault')];
  assert.equal(summaryFor(turns, 'note:a'), 'new');
  assert.equal(summaryFor(turns, 'wiki'), null);
});

test('unseenTurns: turns neither sent nor summarized', () => {
  const turns = [u('q1'), a('a1'), u('q2'), a('a2'), u('q3'), a('a3')];
  assert.equal(unseenTurns(turns, 'note:a', 2), 4);
  assert.equal(unseenTurns(turns, 'note:a', 6), 0);
});

test('unseenTurns: nothing before a summary counts', () => {
  const turns = [u('q1'), a('a1'), s('sum'), u('q2'), a('a2')];
  assert.equal(unseenTurns(turns, 'note:a', 2), 0);
});

test('compactInput: the previous summary, then the turns since, in order', () => {
  const turns = [u('q1'), a('a1'), s('sum'), u('q2'), a('a2'), u('elsewhere', 'vault')];
  const input = compactInput(turns, 'note:a', 1000, cost);
  assert.ok(input);
  assert.equal(input.turns, 2);
  assert.match(input.text, /before this:\nsum\n\nConversation:\nUser: q2\n\nAssistant: a2$/);
});

test('compactInput: keeps the newest turns when they do not all fit', () => {
  const turns = [u('first question'), a('first answer'), u('q2'), a('a2')];
  const input = compactInput(turns, 'note:a', 30, cost);
  assert.ok(input);
  assert.equal(input.turns, 2);
  assert.doesNotMatch(input.text, /first/);
});

test('compactInput: nothing to condense', () => {
  assert.equal(compactInput([s('sum')], 'note:a', 1000, cost), null);
});
