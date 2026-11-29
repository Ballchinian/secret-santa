import { Hono } from 'hono';
import type { HubEvent } from '../../shared/types.ts';
import { sql, type EventRow } from '../db.ts';
import { detailsOf, statusOf } from '../events.ts';
import type { Env } from '../identity.ts';

export const hubRoutes = new Hono<Env>()
    .get('/hub', async (c) => {
        const userId = c.get('userId');
        if (!userId) return c.json<HubEvent[]>([]);

        const rows = await sql<(EventRow & { people: number; voteWaiting: boolean })[]>`
            select e.*,
                (select count(*)::int from members where event_id = e.id) as people,
                exists (
                    select 1 from proposals p
                    where p.event_id = e.id
                    and not exists (select 1 from votes v where v.proposal_id = p.id and v.member_id = m.id)
                ) as vote_waiting
            from members m
            join events e on e.id = m.event_id
            where m.user_id = ${userId}
            order by e.date`;

        return c.json<HubEvent[]>(rows.map((row) => {
            const status = statusOf(row);
            return {
                ...detailsOf(row),
                code: row.code,
                status,
                people: row.people,
                voteWaiting: status !== 'ended' && row.voteWaiting,
            };
        }));
    });
