export const MIN_PEOPLE_TO_DRAW = 3;

export const MIN_OPTIONS = 2;

export function maxExclusions(groupSize: number) {
    return Math.max(0, groupSize - 1 - MIN_OPTIONS);
}
