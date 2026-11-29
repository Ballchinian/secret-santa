import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { Details, Status } from '../shared/types.ts';
import { sql, type EventRow, type MemberRow } from './db.ts';
import { recordMiss, refuseIfGuessing } from './rateLimit.ts';
import { today } from './schemas.ts';

export async function findEvent(c: Context, code: string) {
    refuseIfGuessing(c);
    const [event] = await sql<EventRow[]>`select * from events where code = ${code.toUpperCase()}`;
    if (event) return event;
    recordMiss(c);
    throw new HTTPException(404, { message: 'No exchange has that code.' });
}

export async function findEventById(id: string) {
    const [event] = await sql<EventRow[]>`select * from events where id = ${id}`;
    return event;
}

export function membersOf(eventId: string) {
    return sql<MemberRow[]>`select * from members where event_id = ${eventId} order by joined_at`;
}

export function requireMember(members: MemberRow[], userId: string | null) {
    const member = members.find((m) => m.userId === userId);
    if (!member) throw new HTTPException(403, { message: "You're not in this exchange." });
    return member;
}

export function statusOf(event: EventRow): Status {
    if (event.date < today()) return 'ended';
    if (event.drawnAt) return 'drawn';
    return 'waiting';
}

export function detailsOf(event: EventRow): Details {
    const { name, date, budget, currency, theme, location } = event;
    return { name, date, budget, currency, theme, location };
}
