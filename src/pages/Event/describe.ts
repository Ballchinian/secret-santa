import type { Action, Details, MemberView } from '../../../shared/types';
import { formatBudget, formatDate } from '../../format';

const FIELDS: { label: string; show: (details: Details) => string }[] = [
    { label: 'Name', show: (d) => d.name },
    { label: 'Date', show: (d) => formatDate(d.date) },
    { label: 'Budget', show: (d) => formatBudget(d.budget, d.currency) },
    { label: 'Theme', show: (d) => d.theme || 'none' },
    { label: 'Location', show: (d) => d.location || 'none' },
];

function describeEdit(before: Details, after: Details) {
    const changes = FIELDS
        .filter(({ show }) => show(before) !== show(after))
        .map(({ label, show }) => `${label} ${show(before)} → ${show(after)}`);
    return changes.join(', ') || 'No changes';
}

export function describeAction(action: Action, view: MemberView) {
    const nameOf = (id: string) => view.members.find((m) => m.id === id)?.name ?? 'someone';

    switch (action.type) {
        case 'edit': return describeEdit(view.details, action.details);
        case 'remove': return `Remove ${nameOf(action.memberId)}`;
        case 'draw': return 'Draw names';
        case 'makeOrganiser': return `Make ${nameOf(action.memberId)} the organiser`;
        case 'reclaim': return `Let ${nameOf(action.memberId)} back in on a new device`;
    }
}
