import { Button, Card, FormError, QuietText } from '@ethannewiss/ui-react';
import { Badge, Heading, Icon, MemberTile } from '@ui';
import type { Member, MemberView } from '../../../shared/types';
import { api } from '../../api';
import { useAction } from '../../useApi';
import layout from '../Page/Page.module.css';
import { ChangeOrganiser } from './ChangeOrganiser';
import styles from './Event.module.css';

interface MembersProps {
    view: MemberView;
    refresh: () => Promise<void>;
}

export function Members({ view, refresh }: MembersProps) {
    const { run, busy, error } = useAction(refresh);
    const canManage = view.status !== 'ended';

    function remove(member: Member) {
        if (view.me.isOrganiser && !confirm(`Remove ${member.name} from the exchange?`)) return;
        run(() => api('POST', `/events/${view.code}/actions`, { type: 'remove', memberId: member.id }));
    }

    function removeButtonFor(member: Member) {
        if (!canManage || member.isOrganiser || member.id === view.me.id) return undefined;
        return (
            <Button variant="quiet" isDisabled={busy} aria-label={`Remove ${member.name}`} onPress={() => remove(member)}>
                <Icon name="x" size={16} />
            </Button>
        );
    }

    return (
        <Card>
            <div className={layout.between}>
                <Heading>Who's in</Heading>
                <Badge>{view.members.length} {view.members.length === 1 ? 'person' : 'people'}</Badge>
            </div>
            <div className={styles.members}>
                {view.members.map((member) => (
                    <MemberTile
                        key={member.id}
                        name={member.name}
                        role={[member.isOrganiser && 'Organiser', member.id === view.me.id && 'You'].filter(Boolean).join(' · ')}
                        action={removeButtonFor(member)}
                    />
                ))}
            </div>
            {canManage && <ChangeOrganiser view={view} refresh={refresh} />}
            {!view.me.isOrganiser && canManage && <QuietText>Removing someone starts a vote.</QuietText>}
            <FormError>{error}</FormError>
        </Card>
    );
}
