import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maxExclusions } from '../shared/rules.ts';
import { drawNames, removeFromDraw, hasTooFewOptions, type Drawer } from './draw.ts';

function group(size: number, exclusions: Record<string, string[]> = {}): Drawer[] {
    return Array.from({ length: size }, (_, i) => {
        const id = String.fromCharCode(97 + i);
        return { id, exclusions: exclusions[id] ?? [] };
    });
}

function assertValidDraw(people: Drawer[], givesTo: Map<string, string>) {
    assert.equal(givesTo.size, people.length);
    assert.equal(new Set(givesTo.values()).size, people.length);
    for (const [giver, receiver] of givesTo) assert.notEqual(giver, receiver);
}

test('nobody draws themselves and everyone is drawn once', () => {
    for (let size = 2; size <= 12; size++) {
        for (let run = 0; run < 50; run++) {
            const people = group(size);
            assertValidDraw(people, drawNames(people).givesTo);
        }
    }
});

test('exclusions are respected when possible', () => {
    const people = group(5, { a: ['b', 'c'], b: ['a'], d: ['e'] });
    for (let run = 0; run < 100; run++) {
        const { givesTo, exclusionsIgnored } = drawNames(people);
        assertValidDraw(people, givesTo);
        assert.equal(exclusionsIgnored, null);
        for (const person of people) assert.ok(!person.exclusions.includes(givesTo.get(person.id)!));
    }
});

test('someone with too few options has their exclusions ignored', () => {
    const people = group(4, { a: ['b', 'c'] });
    assert.ok(hasTooFewOptions(people[0], people));
    const { givesTo, exclusionsIgnored } = drawNames(people);
    assertValidDraw(people, givesTo);
    assert.equal(exclusionsIgnored, 'too_few');
});

test('a person excluded by everyone still gets a Secret Santa', () => {
    const people = group(5, { a: ['e'], b: ['e'], c: ['e'], d: ['e'] });
    for (let run = 0; run < 50; run++) {
        const { givesTo, exclusionsIgnored } = drawNames(people);
        assertValidDraw(people, givesTo);
        assert.equal(exclusionsIgnored, 'no_fit');
    }
});

test('a large group where everyone excludes one person finishes quickly', () => {
    const people = group(26, Object.fromEntries('abcdefghijklmnopqrstuvwxy'.split('').map((id) => [id, ['z']])));
    const { givesTo } = drawNames(people);
    assertValidDraw(people, givesTo);
});

test('removing someone passes their person to whoever gave to them', () => {
    const givesTo = new Map([['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a']]);
    assert.deepEqual(removeFromDraw(givesTo, 'b'), new Map([['a', 'c']]));
});

test('removing someone from a pair who drew each other swaps with one other pair', () => {
    const givesTo = new Map([['a', 'b'], ['b', 'a'], ['c', 'd'], ['d', 'c']]);
    const changes = removeFromDraw(givesTo, 'b', () => 0);
    assert.deepEqual(changes, new Map([['a', 'd'], ['c', 'a']]));

    const after = new Map(givesTo);
    after.delete('b');
    for (const [giver, receiver] of changes) after.set(giver, receiver!);
    assertValidDraw(group(4).filter((person) => person.id !== 'b'), after);
});

test('removing someone not in the draw changes nothing', () => {
    assert.equal(removeFromDraw(new Map([['a', 'b'], ['b', 'a']]), 'z').size, 0);
});

test('everyone must keep at least 2 people they could draw', () => {
    assert.equal(maxExclusions(3), 0);
    assert.equal(maxExclusions(4), 1);
    assert.equal(maxExclusions(10), 7);
});
