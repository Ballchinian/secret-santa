import { useState } from 'react';
import { Button, ButtonRow, Form, Select, SubmitButton } from '@ethannewiss/ui-react';
import type { MemberView } from '../../../shared/types';
import { api } from '../../api';
import { useAction } from '../../useApi';

interface ChangeOrganiserProps {
    view: MemberView;
    refresh: () => Promise<void>;
}

export function ChangeOrganiser({ view, refresh }: ChangeOrganiserProps) {
    const [open, setOpen] = useState(false);
    const { run, busy, error } = useAction(refresh);

    const candidates = view.members.filter((m) => !m.isOrganiser && m.id !== view.me.id);
    if (candidates.length === 0) return null;

    function change(form: FormData) {
        return run(async () => {
            await api('POST', `/events/${view.code}/actions`, { type: 'makeOrganiser', memberId: form.get('memberId') });
            setOpen(false);
        });
    }

    if (!open) return <Button variant="quiet" onPress={() => setOpen(true)}>{view.me.isOrganiser ? 'Change organiser' : 'Suggest a new organiser'}</Button>;

    return (
        <Form errors={{ form: error }} isPending={busy} onSubmit={(event) => { event.preventDefault(); change(new FormData(event.currentTarget)); }}>
            <Select
                label="New organiser"
                name="memberId"
                isRequired
                autoFocus
                description={view.me.isOrganiser ? "You'll stop being the organiser." : 'This starts a vote for the group.'}
                options={candidates.map((m) => ({ id: m.id, label: m.name }))}
            />
            <ButtonRow>
                <SubmitButton>{view.me.isOrganiser ? 'Make organiser' : 'Start a vote'}</SubmitButton>
                <Button variant="quiet" onPress={() => setOpen(false)}>Cancel</Button>
            </ButtonRow>
        </Form>
    );
}
