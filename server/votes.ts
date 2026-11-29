export type Outcome = 'passed' | 'failed' | 'open';

export interface Tally {
    groupSize: number;
    yes: number;
    no: number;
    organiserVote: boolean | null;
}

export function votesNeeded(groupSize: number) {
    return Math.floor(groupSize / 2) + 1;
}

export function voteOutcome({ groupSize, yes, no, organiserVote }: Tally): Outcome {
    const needed = votesNeeded(groupSize);
    if (organiserVote === true || yes >= needed) return 'passed';
    if (organiserVote === false && groupSize - no < needed) return 'failed';
    return 'open';
}
