import { useState } from 'react';
import { Button, ButtonRow, Card, Form, QuietText, SubmitButton } from '@ethannewiss/ui-react';
import { Heading, Stat } from '@ui';
import type { MemberView } from '../../../shared/types';
import { api } from '../../api';
import { daysUntil, formatBudget, formatDate } from '../../format';
import { useAction } from '../../useApi';
import { DetailsFields } from '../DetailsFields/DetailsFields';
import { readDetails } from '../DetailsFields/readDetails';
import layout from '../Page/Page.module.css';
import styles from './Event.module.css';

interface DetailsProps {
    view: MemberView;
    refresh: () => Promise<void>;
}

export function Details({ view, refresh }: DetailsProps) {
    const [editing, setEditing] = useState(false);
    const { run, busy, error } = useAction(refresh);
    const { details, me } = view;

    function save(form: FormData) {
        return run(async () => {
            await api('POST', `/events/${view.code}/actions`, { type: 'edit', details: readDetails(form) });
            setEditing(false);
        });
    }

    return (
        <Card>
            <div className={layout.between}>
                <Heading>Details</Heading>
                {view.status !== 'ended' && !editing && <Button variant="quiet" onPress={() => setEditing(true)}>Edit</Button>}
            </div>

            {editing ? (
                <Form errors={{ form: error }} isPending={busy} onSubmit={(event) => { event.preventDefault(); save(new FormData(event.currentTarget)); }}>
                    <DetailsFields initial={details} />
                    {!me.isOrganiser && <QuietText>Your change becomes a vote for the group.</QuietText>}
                    <ButtonRow>
                        <SubmitButton>{me.isOrganiser ? 'Save' : 'Propose'}</SubmitButton>
                        <Button variant="quiet" onPress={() => setEditing(false)}>Cancel</Button>
                    </ButtonRow>
                </Form>
            ) : (
                <div className={styles.stats}>
                    <Stat label="Date" value={`${formatDate(details.date)} · ${daysUntil(details.date)}`} />
                    <Stat label="Budget" value={formatBudget(details.budget, details.currency)} />
                    {details.theme && <Stat label="Theme" value={details.theme} />}
                    {details.location && <Stat label="Location" value={details.location} />}
                </div>
            )}
        </Card>
    );
}
