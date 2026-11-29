import { test } from 'node:test';
import assert from 'node:assert/strict';
import { voteOutcome, votesNeeded } from './votes.ts';

test('more than half of the group is needed', () => {
    assert.equal(votesNeeded(3), 2);
    assert.equal(votesNeeded(4), 3);
    assert.equal(votesNeeded(5), 3);
});

test('the organiser saying yes passes it straight away', () => {
    assert.equal(voteOutcome({ groupSize: 6, yes: 1, no: 3, organiserVote: true }), 'passed');
});

test('a strict majority passes it', () => {
    assert.equal(voteOutcome({ groupSize: 4, yes: 2, no: 0, organiserVote: null }), 'open');
    assert.equal(voteOutcome({ groupSize: 4, yes: 3, no: 0, organiserVote: null }), 'passed');
});

test('it fails once enough people say no, including the organiser', () => {
    assert.equal(voteOutcome({ groupSize: 4, yes: 1, no: 2, organiserVote: false }), 'failed');
});

test('it stays open while the organiser could still approve', () => {
    assert.equal(voteOutcome({ groupSize: 4, yes: 1, no: 3, organiserVote: null }), 'open');
});
