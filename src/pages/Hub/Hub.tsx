import { Link, useNavigate } from 'react-router';
import { Button, ButtonRow, Card, FormError, QuietText } from '@ethannewiss/ui-react';
import { Badge, Heading, Icon, Stat } from '@ui';
import type { Currency, HubEvent, Status } from '../../../shared/types';
import { daysUntil, formatDate, formatMoney } from '../../format';
import { useInstallPrompt } from '../../hooks/useInstallPrompt';
import { useApi } from '../../useApi';
import { Page } from '../Page/Page';
import layout from '../Page/Page.module.css';
import styles from './Hub.module.css';

const STATUS_LABELS: Record<Status, string> = {
    waiting: 'Waiting for people',
    drawn: 'Names drawn',
    ended: 'Ended',
};

function totalToSpend(events: HubEvent[]) {
    const totals = new Map<Currency, number>();
    for (const event of events) {
        if (event.status === 'ended' || event.budget === null) continue;
        totals.set(event.currency, (totals.get(event.currency) ?? 0) + event.budget);
    }
    return [...totals].map(([currency, amount]) => formatMoney(amount, currency)).join(' · ');
}

function Hub() {
    const navigate = useNavigate();
    const { data: events, error } = useApi<HubEvent[]>('/hub');
    const total = events && totalToSpend(events);
    const { canInstall, showIOSHint, install } = useInstallPrompt();

    return (
        <Page snow>
            <Heading level={1}>Your exchanges</Heading>
            {total && <Stat label="Total to spend" value={total} />}
            <ButtonRow>
                <Button onPress={() => navigate('/create')}><Icon name="plus" size={18} /> Create</Button>
                <Button variant="secondary" onPress={() => navigate('/join')}><Icon name="users" size={18} /> Join</Button>
                <Button variant="quiet" onPress={() => navigate('/key')}><Icon name="key" size={18} /> Your Santa key</Button>
                {canInstall &&<Button variant="quiet" onPress={install}><Icon name="download" size={18} /> Install app</Button>}
            </ButtonRow>
            {showIOSHint && <QuietText>To install, tap Share then Add to Home Screen.</QuietText>}

            <FormError>{error}</FormError>
            {events?.length === 0 && (
                <Card>
                    <Heading>No exchanges yet</Heading>
                    <QuietText>Create one for your group, or join with an invite code.</QuietText>
                    <QuietText>Been here before? <Link to="/key" className={layout.link}>Use your Santa key</Link></QuietText>
                </Card>
            )}

            {events?.map((event) => (
                <Link key={event.code} to={`/e/${event.code}`} className={styles.eventLink}>
                    <Card>
                        <div className={layout.between}>
                            <Heading level={3}>{event.name}</Heading>
                            <span className={layout.row}>
                                {event.voteWaiting && <Badge tone="gold">Vote waiting</Badge>}
                                <Badge tone={event.status === 'drawn' ? 'berry' : 'forest'}>{STATUS_LABELS[event.status]}</Badge>
                            </span>
                        </div>
                        <div className={styles.stats}>
                            <Stat label="Date" value={`${formatDate(event.date)} · ${daysUntil(event.date)}`} />
                            <Stat label="People" value={event.people} />
                            {event.budget !== null && <Stat label="Budget" value={formatMoney(event.budget, event.currency)} />}
                            {event.location && <Stat label="Location" value={event.location} />}
                            {event.theme && <Stat label="Theme" value={event.theme} />}
                        </div>
                    </Card>
                </Link>
            ))}
        </Page>
    );
}

export default Hub;
