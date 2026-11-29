import { randomInt } from 'node:crypto';
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { maxExclusions, MIN_OPTIONS } from '../../shared/rules.ts';
import type { Action, EventView, JoinResult } from '../../shared/types.ts';
import { removeMember, settleProposals, talliesOf } from '../actions.ts';
import { sql, type EventRow } from '../db.ts';
import { hasTooFewOptions } from '../draw.ts';
import { detailsOf, findEvent, membersOf, requireMember, statusOf } from '../events.ts';
import { ensureUser, requireUser, type Env } from '../identity.ts';
import * as schemas from '../schemas.ts';
import { votesNeeded } from '../votes.ts';

const CODE_CHARACTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function makeCode() {
    return Array.from({ length: 6 }, () => CODE_CHARACTERS[randomInt(CODE_CHARACTERS.length)]).join('');
}

function refuseIfEnded(event: EventRow) {
    if (statusOf(event) === 'ended') throw new HTTPException(409, { message: 'This exchange has ended.' });
}

export const eventRoutes = new Hono<Env>()
    .post('/events', async (c) => {
        const { yourName, ...details } = schemas.createEvent.parse(await c.req.json());
        const userId = await ensureUser(c);

        let event: EventRow | undefined;
        while (!event) {
            [event] = await sql<EventRow[]>`
                insert into events ${sql({ ...details, code: makeCode() })}
                on conflict (code) do nothing returning *`;
        }
        await sql`insert into members ${sql({ eventId: event.id, userId, name: yourName, isOrganiser: true })}`;
        return c.json({ code: event.code });
    })

    .get('/events/:code', async (c) => {
        const event = await findEvent(c, c.req.param('code'));
        const userId = c.get('userId');
        const members = await membersOf(event.id);
        const me = members.find((m) => m.userId === userId);
        const status = statusOf(event);

        if (!me) {
            const [request] = userId ? await sql`select 1 from proposals where event_id = ${event.id} and proposer_id = ${userId}` : [];
            return c.json<EventView>({
                role: 'guest',
                code: event.code,
                status,
                name: event.name,
                date: event.date,
                people: members.length,
                reclaimRequested: Boolean(request),
            });
        }

        const myExclusions = await sql<{ excludedId: string }[]>`select excluded_id from exclusions where member_id = ${me.id}`;
        const exclusions = myExclusions.map((e) => e.excludedId);
        const yourPerson = members.find((m) => m.id === me.givesTo);
        const tallies = status === 'ended' ? [] : await talliesOf(event.id, me.id);

        return c.json<EventView>({
            role: 'member',
            code: event.code,
            status,
            details: detailsOf(event),
            exclusionsIgnored: event.exclusionsIgnored,
            members: members.map(({ id, name, isOrganiser }) => ({ id, name, isOrganiser })),
            me: {
                id: me.id,
                name: me.name,
                isOrganiser: me.isOrganiser,
                hints: me.hints,
                exclusions,
                exclusionsWillBeIgnored: status === 'waiting' && hasTooFewOptions({ id: me.id, exclusions }, members),
            },
            yourPerson: yourPerson ? { name: yourPerson.name, hints: yourPerson.hints } : null,
            proposals: tallies.map(({ id, action, proposerId, proposerName, yes, myVote }) => ({
                id,
                action,
                proposerName,
                yes,
                needed: votesNeeded(members.length),
                myVote,
                isMine: proposerId === userId,
            })),
        });
    })

    .post('/events/:code/join', async (c) => {
        const event = await findEvent(c, c.req.param('code'));
        const { name } = schemas.nameBody.parse(await c.req.json());
        const members = await membersOf(event.id);

        if (members.some((m) => m.userId === c.get('userId'))) return c.json<JoinResult>({ joined: true });
        refuseIfEnded(event);
        if (event.drawnAt) throw new HTTPException(409, { message: 'Names have already been drawn, so joining is closed.' });

        const sameName = members.find((m) => m.name.toLowerCase() === name.toLowerCase());
        if (sameName) return c.json<JoinResult>({ joined: false, nameTaken: sameName.name });

        const userId = await ensureUser(c);
        await sql`insert into members ${sql({ eventId: event.id, userId, name })}`;
        return c.json<JoinResult>({ joined: true });
    })

    .post('/events/:code/reclaim', async (c) => {
        const event = await findEvent(c, c.req.param('code'));
        const { name } = schemas.nameBody.parse(await c.req.json());
        const members = await membersOf(event.id);
        refuseIfEnded(event);

        const member = members.find((m) => m.name.toLowerCase() === name.toLowerCase());
        if (!member) throw new HTTPException(404, { message: 'Nobody in this exchange has that name.' });

        const userId = await ensureUser(c);
        if (members.some((m) => m.userId === userId)) throw new HTTPException(409, { message: "You're already in this exchange." });

        const action: Action = { type: 'reclaim', memberId: member.id };
        await sql`delete from proposals where event_id = ${event.id} and proposer_id = ${userId}`;
        await sql`insert into proposals (event_id, proposer_id, action) values (${event.id}, ${userId}, ${sql.json(action)})`;
        return c.json({ requested: true });
    })

    .put('/events/:code/me', async (c) => {
        const event = await findEvent(c, c.req.param('code'));
        const { hints, exclusions } = schemas.me.parse(await c.req.json());
        const members = await membersOf(event.id);
        const me = requireMember(members, requireUser(c));

        if (statusOf(event) === 'waiting') {
            const others = new Set(members.filter((m) => m.id !== me.id).map((m) => m.id));
            if (!exclusions.every((id) => others.has(id))) throw new HTTPException(400, { message: 'You can only exclude people in this exchange.' });
            if (exclusions.length > maxExclusions(members.length)) {
                throw new HTTPException(409, { message: `You need to leave at least ${MIN_OPTIONS} people you could draw.` });
            }

            await sql`delete from exclusions where member_id = ${me.id}`;
            if (exclusions.length > 0) {
                await sql`insert into exclusions ${sql(exclusions.map((excludedId) => ({ memberId: me.id, excludedId })))}`;
            }
        }

        await sql`update members set hints = ${hints} where id = ${me.id}`;
        return c.json({ saved: true });
    })

    .post('/events/:code/leave', async (c) => {
        const event = await findEvent(c, c.req.param('code'));
        const members = await membersOf(event.id);
        const me = requireMember(members, requireUser(c));

        if (me.isOrganiser && members.length > 1) {
            throw new HTTPException(409, { message: 'Make someone else organiser before you leave.' });
        }
        await removeMember(event, me);
        await settleProposals(event.id);
        return c.json({ left: true });
    });
