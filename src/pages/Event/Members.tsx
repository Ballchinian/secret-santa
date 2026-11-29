import { Badge, Button, Card, Heading, Icon, MemberTile, Text } from '@ui';
import type { Action, Member, MemberView } from '../../../shared/types';
import { api } from '../../api';
import { useAction } from '../../useApi';
import layout from '../Page/Page.module.css';
import styles from './Event.module.css';

interface MembersProps {
    view: MemberView;
    refresh: () => Promise<void>;
}

export function Members({ view, refresh }: MembersProps) {
    const { run, busy, error } = useAction(refresh);
    const canManage = view.status !== 'ended';

    function act(action: Action, question: string) {
        if (view.me.isOrganiser && !confirm(question)) return;
        run(() => api('POST', `/events/${view.code}/actions`, action));
    }

    function actionsFor(member: Member) {
        if (!canManage || member.isOrganiser || member.id === view.me.id) return undefined;
        return (
            <span className={styles.memberActions}>
                <Button
                    variant="quiet"
                    isDisabled={busy}
                    onPress={() => act({ type: 'makeOrganiser', memberId: member.id }, `Make ${member.name} the organiser? You'll stop being the organiser.`)}
                >
                    Make organiser
                </Button>
                <Button
                    variant="quiet"
                    isDisabled={busy}
                    aria-label={`Remove ${member.name}`}
                    onPress={() => act({ type: 'remove', memberId: member.id }, `Remove ${member.name} from the exchange?`)}
                >
                    <Icon name="x" size={16} />
                </Button>
            </span>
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
                        action={actionsFor(member)}
                    />
                ))}
            </div>
            {!view.me.isOrganiser && canManage && <Text muted>Removing someone or changing the organiser becomes a vote.</Text>}
            {error && <Text role="alert" className={layout.error}>{error}</Text>}
        </Card>
    );
}
