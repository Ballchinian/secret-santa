import { MIN_OPTIONS } from '../shared/rules.ts';
import type { IgnoredReason } from '../shared/types.ts';

export interface Drawer {
    id: string;
    exclusions: string[];
}

type Random = () => number;

export function optionsFor(person: Drawer, people: { id: string }[]) {
    return people
        .filter((other) => other.id !== person.id && !person.exclusions.includes(other.id))
        .map((other) => other.id);
}

export function hasTooFewOptions(person: Drawer, people: { id: string }[]) {
    return person.exclusions.length > 0 && optionsFor(person, people).length < MIN_OPTIONS;
}

export function drawNames(people: Drawer[], random: Random = Math.random) {
    let exclusionsIgnored: IgnoredReason | null = null;
    const ignoreExclusions = (person: Drawer) => optionsFor({ id: person.id, exclusions: [] }, people);

    const allowed = new Map<string, string[]>();
    const relaxable: Drawer[] = [];
    for (const person of people) {
        if (hasTooFewOptions(person, people)) {
            exclusionsIgnored = 'too_few';
            allowed.set(person.id, ignoreExclusions(person));
        } else {
            allowed.set(person.id, optionsFor(person, people));
            if (person.exclusions.length > 0) relaxable.push(person);
        }
    }

    const relaxOrder = shuffle(relaxable, random);

    for (;;) {
        const givesTo = match(allowed, random);
        if (givesTo) return { givesTo, exclusionsIgnored };

        const next = relaxOrder.pop();
        if (!next) throw new Error('No draw is possible');
        allowed.set(next.id, ignoreExclusions(next));
        exclusionsIgnored = 'no_fit';
    }
}

function match(allowed: Map<string, string[]>, random: Random) {
    const giverOf = new Map<string, string>();

    function give(giver: string, tried: Set<string>): boolean {
        for (const receiver of shuffle(allowed.get(giver)!, random)) {
            if (tried.has(receiver)) continue;
            tried.add(receiver);
            const currentGiver = giverOf.get(receiver);
            if (currentGiver === undefined || give(currentGiver, tried)) {
                giverOf.set(receiver, giver);
                return true;
            }
        }
        return false;
    }

    for (const giver of shuffle([...allowed.keys()], random)) {
        if (!give(giver, new Set())) return null;
    }
    return new Map([...giverOf].map(([receiver, giver]) => [giver, receiver]));
}

export function removeFromDraw(givesTo: Map<string, string>, removedId: string, random: Random = Math.random) {
    const changes = new Map<string, string | null>();
    const giver = [...givesTo].find(([, receiver]) => receiver === removedId)?.[0];
    const receiver = givesTo.get(removedId);
    if (!giver || !receiver) return changes;

    if (giver !== receiver) return changes.set(giver, receiver);

    const otherPairs = [...givesTo].filter(([id]) => id !== giver && id !== removedId);
    if (otherPairs.length === 0) return changes.set(giver, null);

    const [swapGiver, swapReceiver] = otherPairs[Math.floor(random() * otherPairs.length)];
    return changes.set(giver, swapReceiver).set(swapGiver, giver);
}

function shuffle<T>(items: T[], random: Random) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}
