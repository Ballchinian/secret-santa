import { z } from 'zod';

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export function today() {
    return new Date().toISOString().slice(0, 10);
}

function isWithinAYear(date: string) {
    const aYearFromNow = new Date(Date.now() + ONE_YEAR_MS).toISOString().slice(0, 10);
    return date >= today() && date <= aYearFromNow;
}

const optionalText = z.string().trim().max(100);

export const personName = z.string().trim().min(1).max(40, 'Keep names to 40 characters or fewer.');

export const nameBody = z.object({ name: personName });

export const details = z.object({
    name: z.string().trim().min(1).max(60),
    date: z.iso.date().refine(isWithinAYear, 'Pick a date within the next year.'),
    budget: z.number().int().min(0).max(100_000).nullable(),
    currency: z.enum(['£', '$', '€']),
    theme: optionalText,
    location: optionalText,
});

export const createEvent = details.extend({ yourName: personName });

export const action = z.discriminatedUnion('type', [
    z.object({ type: z.literal('edit'), details }),
    z.object({ type: z.literal('remove'), memberId: z.uuid() }),
    z.object({ type: z.literal('draw') }),
    z.object({ type: z.literal('makeOrganiser'), memberId: z.uuid() }),
]);

export const me = z.object({
    hints: z.string().trim().max(500),
    exclusions: z.array(z.uuid()).max(100).transform((ids) => [...new Set(ids)]),
});
