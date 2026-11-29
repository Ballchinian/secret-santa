import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { z } from 'zod';
import { applyAction, checkAction, settleProposals } from '../actions.ts';
import { sql } from '../db.ts';
import { findEvent, membersOf, requireMember } from '../events.ts';
import { requireUser, type Env } from '../identity.ts';
import * as schemas from '../schemas.ts';

async function findProposal(id: string) {
    const [proposal] = await sql<{ id: string; eventId: string; proposerId: string }[]>`
        select id, event_id, proposer_id from proposals where id = ${z.uuid().parse(id)}`;
    if (!proposal) throw new HTTPException(404, { message: 'That vote has already finished.' });
    return proposal;
}

export const voteRoutes = new Hono<Env>()
    .post('/events/:code/actions', async (c) => {
        const event = await findEvent(c, c.req.param('code'));
        const action = schemas.action.parse(await c.req.json());
        const userId = requireUser(c);
        const members = await membersOf(event.id);
        const me = requireMember(members, userId);
        checkAction(event, members, me, action);

        if (me.isOrganiser) {
            await applyAction(event, action, userId);
        } else {
            const [proposal] = await sql<{ id: string }[]>`
                insert into proposals (event_id, proposer_id, action) values (${event.id}, ${userId}, ${sql.json(action)})
                on conflict (event_id, proposer_id) do nothing returning id`;
            if (!proposal) throw new HTTPException(409, { message: 'You already have a vote open. Wait for it to finish first.' });
            await sql`insert into votes (proposal_id, member_id, yes) values (${proposal.id}, ${me.id}, true)`;
        }

        await settleProposals(event.id);
        return c.json({ applied: me.isOrganiser });
    })

    .post('/proposals/:id/vote', async (c) => {
        const proposal = await findProposal(c.req.param('id'));
        const { yes } = z.object({ yes: z.boolean() }).parse(await c.req.json());
        const me = requireMember(await membersOf(proposal.eventId), requireUser(c));

        await sql`
            insert into votes (proposal_id, member_id, yes) values (${proposal.id}, ${me.id}, ${yes})
            on conflict (proposal_id, member_id) do update set yes = excluded.yes`;
        await settleProposals(proposal.eventId);
        return c.json({ voted: true });
    })

    .delete('/proposals/:id', async (c) => {
        const proposal = await findProposal(c.req.param('id'));
        if (proposal.proposerId !== requireUser(c)) throw new HTTPException(403, { message: 'Only the person who asked can withdraw it.' });

        await sql`delete from proposals where id = ${proposal.id}`;
        return c.json({ withdrawn: true });
    });
