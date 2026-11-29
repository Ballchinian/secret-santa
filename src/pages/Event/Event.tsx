import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button, Card, Eyebrow, Heading, Text } from '@ui';
import { MIN_PEOPLE_TO_DRAW } from '../../../shared/rules';
import type { EventView, MemberView } from '../../../shared/types';
import { api } from '../../api';
import { daysUntil, formatDate } from '../../format';
import { readFlag, writeFlag } from '../../storage';
import { useAction, useApi } from '../../useApi';
import { Page } from '../Page/Page';
import layout from '../Page/Page.module.css';
import { Details } from './Details';
import { Guest } from './Guest';
import { Invite } from './Invite';
import { Me } from './Me';
import { Members } from './Members';
import { Votes } from './Votes';
import { YourPerson } from './YourPerson';
import styles from './Event.module.css';

const IGNORED_NOTICES = {
    too_few: 'Some exclusions were ignored because someone had too few people left to draw.',
    no_fit: 'Some exclusions were ignored because no draw could keep them all, and everyone needed a Secret Santa.',
};

function Event() {
    const { code = '' } = useParams();
    const { data, error, refresh } = useApi<EventView>(`/events/${code}`);

    if (!data && error) {
        return (
            <Page>
                <Card>
                    <Heading>Hmm, that didn't work</Heading>
                    <Text muted>{error}</Text>
                    <Text><Link to="/join" className={layout.link}>Try another code</Link></Text>
                </Card>
            </Page>
        );
    }

    return (
        <Page snow wide={data?.role === 'member'}>
            {!data && <Text muted>Loading…</Text>}
            {data?.role === 'guest' && <Guest view={data} refresh={refresh} />}
            {data?.role === 'member' && <Exchange view={data} refresh={refresh} />}
        </Page>
    );
}

function Exchange({ view, refresh }: { view: MemberView; refresh: () => Promise<void> }) {
    const { details, status } = view;

    return (
        <>
            <KeyReminder />
            <header>
                <Eyebrow>{formatDate(details.date)} · {daysUntil(details.date)}</Eyebrow>
                <Heading level={1}>{details.name}</Heading>
            </header>
            <div className={styles.columns}>
                <div className={styles.column}>
                    <Votes view={view} refresh={refresh} />
                    {view.yourPerson && <YourPerson code={view.code} person={view.yourPerson} />}
                    {view.exclusionsIgnored && <Text muted>{IGNORED_NOTICES[view.exclusionsIgnored]}</Text>}
                    {status === 'waiting' && <Invite code={view.code} />}
                    <Details view={view} refresh={refresh} />
                </div>
                <div className={styles.column}>
                    <Members view={view} refresh={refresh} />
                    <Me view={view} refresh={refresh} />
                </div>
            </div>
            <Actions view={view} refresh={refresh} />
        </>
    );
}

function Actions({ view, refresh }: { view: MemberView; refresh: () => Promise<void> }) {
    const navigate = useNavigate();
    const { run, busy, error } = useAction(refresh);
    const { me, members, status } = view;
    const enoughPeople = members.length >= MIN_PEOPLE_TO_DRAW;
    const mustHandOver = me.isOrganiser && members.length > 1;

    function leave() {
        if (!confirm('Leave this exchange? You would need a new invite to come back.')) return;
        run(async () => {
            await api('POST', `/events/${view.code}/leave`);
            navigate('/hub');
        });
    }

    return (
        <section className={layout.row}>
            {status === 'waiting' && (
                <Button
                    variant="gold"
                    isDisabled={busy || !enoughPeople}
                    onPress={() => run(() => api('POST', `/events/${view.code}/actions`, { type: 'draw' }))}
                >
                    {me.isOrganiser ? 'Draw names' : 'Ask to draw names'}
                </Button>
            )}
            <Button variant="quiet" isDisabled={busy || mustHandOver} onPress={leave}>Leave exchange</Button>
            {status === 'waiting' && !enoughPeople && <Text muted>You need at least {MIN_PEOPLE_TO_DRAW} people to draw names.</Text>}
            {mustHandOver && <Text muted>Make someone else organiser before you leave.</Text>}
            {error && <Text role="alert" className={layout.error}>{error}</Text>}
        </section>
    );
}

function KeyReminder() {
    const [dismissed, setDismissed] = useState(() => readFlag('key-reminder-dismissed'));
    if (dismissed) return null;

    function dismiss() {
        writeFlag('key-reminder-dismissed');
        setDismissed(true);
    }

    return (
        <Card variant="framed">
            <Eyebrow>Save your Santa key</Eyebrow>
            <Heading level={3}>It's how you get back in</Heading>
            <Text muted>No email, no password. Your key is five words that open your exchanges on any device.</Text>
            <div className={layout.row}>
                <Link to="/key" onClick={dismiss} className={layout.link}>See my key</Link>
                <Button variant="quiet" onPress={dismiss}>Not now</Button>
            </div>
        </Card>
    );
}

export default Event;
