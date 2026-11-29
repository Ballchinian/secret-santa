import postgres from 'postgres';
import { fileURLToPath } from 'node:url';
import type { Currency, IgnoredReason } from '../shared/types.ts';

const DATE_TYPE = 1082;

export const sql = postgres(process.env.DATABASE_URL!, {
    transform: postgres.camel,
    types: {
        date: { to: DATE_TYPE, from: [DATE_TYPE], serialize: (date: string) => date, parse: (date: string) => date },
    },
});

export interface EventRow {
    id: string;
    code: string;
    name: string;
    date: string;
    budget: number | null;
    currency: Currency;
    theme: string;
    location: string;
    drawnAt: Date | null;
    exclusionsIgnored: IgnoredReason | null;
}

export interface MemberRow {
    id: string;
    userId: string;
    name: string;
    hints: string;
    isOrganiser: boolean;
    givesTo: string | null;
}

export async function migrate() {
    await sql.file(fileURLToPath(new URL('./schema.sql', import.meta.url)));
}

export async function purgeOldData() {
    await sql`delete from events where date < current_date - 30`;
    await sql`delete from users where last_seen < current_date - 400`;
}
