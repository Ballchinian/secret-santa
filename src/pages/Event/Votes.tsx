import { Button, Card, Eyebrow, Heading, Text } from '@ui';
import type { MemberView, Proposal } from '../../../shared/types';
import { api } from '../../api';
import { useAction } from '../../useApi';
import layout from '../Page/Page.module.css';
import { describeAction } from './describe';
import styles from './Event.module.css';

interface VotesProps {
    view: MemberView;
    refresh: () => Promise<void>;
}

export function Votes({ view, refresh }: VotesProps) {
    return view.proposals.map((proposal) => (
        <ProposalCard key={proposal.id} proposal={proposal} view={view} refresh={refresh} />
    ));
}

function ProposalCard({ proposal, view, refresh }: VotesProps & { proposal: Proposal }) {
    const { run, busy, error } = useAction(refresh);
    const vote = (yes: boolean) => run(() => api('POST', `/proposals/${proposal.id}/vote`, { yes }));
    const withdraw = () => run(() => api('DELETE', `/proposals/${proposal.id}`));

    return (
        <Card variant="dark">
            <Eyebrow>{proposal.proposerName ? `${proposal.proposerName} asks` : 'Someone on a new device asks'}</Eyebrow>
            <Heading level={3}>{describeAction(proposal.action, view)}</Heading>
            <div className={styles.progress}>
                <span className={styles.dots} aria-hidden="true">
                    {Array.from({ length: proposal.needed }, (_, i) => (
                        <span key={i} className={styles.dot} data-filled={i < proposal.yes || undefined} />
                    ))}
                </span>
                <Text muted>{proposal.yes} of {proposal.needed} needed</Text>
            </div>
            <div className={layout.row}>
                {proposal.isMine ? (
                    <Button variant="quiet" isDisabled={busy} onPress={withdraw}>Withdraw</Button>
                ) : (
                    <>
                        <Button variant="gold" isDisabled={busy || proposal.myVote === true} onPress={() => vote(true)}>
                            {view.me.isOrganiser ? 'Approve' : 'Yes'}
                        </Button>
                        <Button variant="quiet" isDisabled={busy || proposal.myVote === false} onPress={() => vote(false)}>No</Button>
                    </>
                )}
            </div>
            {error && <Text role="alert" className={layout.error}>{error}</Text>}
        </Card>
    );
}
