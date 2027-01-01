import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button, ButtonRow, Card, FormError, QuietText } from '@ethannewiss/ui-react';
import { Eyebrow, FramedCard, Heading, Text } from '@ui';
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
                    <QuietText>{error}</QuietText>
                    <Text><Link to="/join" className={layout.link}>Try another code</Link></Text>
                </Card>
            </Page>
        );
    }

    return (
        <Page snow wide={data?.role === 'member'}>
            {!data && <QuietText>Loading…</QuietText>}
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
            <hgroup>
                <Eyebrow>{formatDate(details.date)} · {daysUntil(details.date)}</Eyebrow>
                <Heading level={1}>{details.name}</Heading>
            </hgroup>
            <div className={styles.columns}>
                <div className={styles.column}>
                    <Votes view={view} refresh={refresh} />
                    {view.yourPerson && <YourPerson code={view.code} person={view.yourPerson} />}
                    {view.exclusionsIgnored && <QuietText>{IGNORED_NOTICES[view.exclusionsIgnored]}</QuietText>}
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
        <ButtonRow>
            {status === 'waiting' && (
                <Button
                    variant="secondary"
                    isDisabled={busy || !enoughPeople}
                    onPress={() => run(() => api('POST', `/events/${view.code}/actions`, { type: 'draw' }))}
                >
                    {me.isOrganiser ? 'Draw names' : 'Ask to draw names'}
                </Button>
            )}
            <Button variant="quiet" isDisabled={busy || mustHandOver} onPress={leave}>Leave exchange</Button>
            {status === 'waiting' && !enoughPeople && <QuietText>You need at least {MIN_PEOPLE_TO_DRAW} people to draw names.</QuietText>}
            {mustHandOver && <QuietText>Make someone else organiser before you leave.</QuietText>}
            <FormError>{error}</FormError>
        </ButtonRow>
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
        <FramedCard>
            <hgroup>
                <Eyebrow>Save your Santa key</Eyebrow>
                <Heading level={3}>It's how you get back in</Heading>
            </hgroup>
            <QuietText>No email, no password. Your key is five words that open your exchanges on any device.</QuietText>
            <ButtonRow>
                <Link to="/key" onClick={dismiss} className={layout.link}>See my key</Link>
                <Button variant="quiet" onPress={dismiss}>Not now</Button>
            </ButtonRow>
        </FramedCard>
    );
}

export default Event;
