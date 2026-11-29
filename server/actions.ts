import { HTTPException } from 'hono/http-exception';
import { MIN_PEOPLE_TO_DRAW } from '../shared/rules.ts';
import type { Action } from '../shared/types.ts';
import { sql, type EventRow, type MemberRow } from './db.ts';
import { drawNames, removeFromDraw } from './draw.ts';
import { findEventById, membersOf, statusOf } from './events.ts';
import { voteOutcome } from './votes.ts';

export interface ProposalTally {
    id: string;
    action: Action;
    proposerId: string;
    proposerName: string | null;
    yes: number;
    no: number;
    organiserVote: boolean | null;
    myVote: boolean | null;
}

function refuse(message: string): never {
    throw new HTTPException(409, { message });
}

export function checkAction(event: EventRow, members: MemberRow[], actor: MemberRow, action: Action) {
    const target = 'memberId' in action ? members.find((m) => m.id === action.memberId) : undefined;
    if ('memberId' in action && !target) refuse("That person isn't in this exchange.");
    if (statusOf(event) === 'ended') refuse('This exchange has ended.');

    if (action.type === 'remove' && target!.isOrganiser) refuse("The organiser can't be removed.");
    if (action.type === 'remove' && target!.id === actor.id) refuse('Use Leave to remove yourself.');
    if (action.type === 'makeOrganiser' && target!.isOrganiser) refuse('They are already the organiser.');
    if (action.type === 'draw' && event.drawnAt) refuse('Names have already been drawn.');
    if (action.type === 'draw' && members.length < MIN_PEOPLE_TO_DRAW) refuse(`You need at least ${MIN_PEOPLE_TO_DRAW} people to draw names.`);
}

export async function applyAction(event: EventRow, action: Action, proposerId: string) {
    if (statusOf(event) === 'ended') return;
    const members = await membersOf(event.id);
    const target = 'memberId' in action ? members.find((m) => m.id === action.memberId) : undefined;
    if ('memberId' in action && !target) return;

    switch (action.type) {
        case 'edit':
            await sql`update events set ${sql(action.details)} where id = ${event.id}`;
            break;
        case 'remove':
            if (!target!.isOrganiser) await removeMember(event, target!);
            break;
        case 'draw':
            await draw(event, members);
            break;
        case 'makeOrganiser':
            await sql`update members set is_organiser = (id = ${target!.id}) where event_id = ${event.id}`;
            break;
        case 'reclaim':
            if (members.some((m) => m.userId === proposerId)) return;
            await sql`delete from proposals where event_id = ${event.id} and proposer_id = ${target!.userId}`;
            await sql`update members set user_id = ${proposerId} where id = ${target!.id}`;
            break;
    }
}

async function draw(event: EventRow, members: MemberRow[]) {
    if (event.drawnAt || members.length < MIN_PEOPLE_TO_DRAW) return;

    const exclusions = await sql<{ memberId: string; excludedId: string }[]>`
        select member_id, excluded_id from exclusions
        where member_id in ${sql(members.map((m) => m.id))}`;
    const people = members.map((member) => ({
        id: member.id,
        exclusions: exclusions.filter((e) => e.memberId === member.id).map((e) => e.excludedId),
    }));

    const { givesTo, exclusionsIgnored } = drawNames(people);
    const claimed = await sql`
        update events set drawn_at = now(), exclusions_ignored = ${exclusionsIgnored}
        where id = ${event.id} and drawn_at is null returning id`;
    if (claimed.length > 0) await setGivesTo(givesTo);
}

async function setGivesTo(changes: Map<string, string | null>) {
    if (changes.size === 0) return;
    await sql`
        update members set gives_to = changes.gives_to::uuid
        from (values ${sql([...changes])}) as changes (id, gives_to)
        where members.id = changes.id::uuid`;
}

export async function removeMember(event: EventRow, member: MemberRow) {
    const members = await membersOf(event.id);
    if (members.length === 1) {
        await sql`delete from events where id = ${event.id}`;
        return;
    }

    if (event.drawnAt) {
        const givesTo = new Map(members.filter((m) => m.givesTo).map((m) => [m.id, m.givesTo!]));
        await setGivesTo(removeFromDraw(givesTo, member.id));
    }
    await sql`
        delete from proposals
        where event_id = ${event.id} and (proposer_id = ${member.userId} or action->>'memberId' = ${member.id})`;
    await sql`delete from members where id = ${member.id}`;
}

export function talliesOf(eventId: string, memberId: string | null = null) {
    return sql<ProposalTally[]>`
        select p.id, p.action, p.proposer_id, proposer.name as proposer_name,
            count(*) filter (where v.yes)::int as yes,
            count(*) filter (where not v.yes)::int as no,
            bool_or(v.yes) filter (where voter.is_organiser) as organiser_vote,
            bool_or(v.yes) filter (where v.member_id = ${memberId}) as my_vote
        from proposals p
        left join members proposer on proposer.event_id = p.event_id and proposer.user_id = p.proposer_id
        left join votes v on v.proposal_id = p.id
        left join members voter on voter.id = v.member_id
        where p.event_id = ${eventId}
        group by p.id, proposer.name
        order by p.created_at`;
}

export async function settleProposals(eventId: string) {
    for (;;) {
        const event = await findEventById(eventId);
        if (!event) return;

        const groupSize = (await membersOf(eventId)).length;
        const decided = (await talliesOf(eventId))
            .map((tally) => ({ tally, outcome: voteOutcome({ groupSize, ...tally }) }))
            .find(({ outcome }) => outcome !== 'open');
        if (!decided) return;

        await sql`delete from proposals where id = ${decided.tally.id}`;
        if (decided.outcome === 'passed') await applyAction(event, decided.tally.action, decided.tally.proposerId);
    }
}
