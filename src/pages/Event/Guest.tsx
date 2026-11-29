import { useState } from 'react';
import { Link } from 'react-router';
import { Button, Card, Eyebrow, Form, Heading, Icon, Text, TextField } from '@ui';
import type { GuestView, JoinResult } from '../../../shared/types';
import { api } from '../../api';
import { formatDate } from '../../format';
import { useAction } from '../../useApi';
import layout from '../Page/Page.module.css';

interface GuestProps {
    view: GuestView;
    refresh: () => Promise<void>;
}

export function Guest({ view, refresh }: GuestProps) {
    const [takenName, setTakenName] = useState<string>();
    const { run, busy, error } = useAction(refresh);
    const isOpen = view.status === 'waiting';

    const askToBeLetBackIn = (name: string) => run(() => api('POST', `/events/${view.code}/reclaim`, { name }));

    function join(name: string) {
        return run(async () => {
            const result = await api<JoinResult>('POST', `/events/${view.code}/join`, { name });
            if (!result.joined) setTakenName(result.nameTaken);
        });
    }

    function submit(form: FormData) {
        const name = String(form.get('name')).trim();
        return isOpen ? join(name) : askToBeLetBackIn(name);
    }

    const preview = (
        <>
            <Eyebrow>{view.people} {view.people === 1 ? 'person' : 'people'} · {formatDate(view.date)}</Eyebrow>
            <Heading>{view.name}</Heading>
        </>
    );

    if (view.reclaimRequested) {
        return (
            <Card variant="dark">
                {preview}
                <Text>Request sent. The organiser, or most of the group, needs to let you back in. This page updates by itself.</Text>
            </Card>
        );
    }

    if (takenName) {
        return (
            <Card variant="dark">
                {preview}
                <div className={layout.row}>
                    <Text>{takenName} is already in. Is this you on a new device?</Text>
                    <Button variant="gold" isDisabled={busy} onPress={() => askToBeLetBackIn(takenName)}>Yes, let me back in</Button>
                </div>
                <Form onSubmit={(event) => {
                    event.preventDefault();
                    join(`${takenName} ${String(new FormData(event.currentTarget).get('alias')).trim()}`);
                }}>
                    <TextField
                        label="Not you? Add a surname or alias"
                        name="alias"
                        isRequired
                        placeholder="e.g. Smith"
                        description={`So everyone can tell you apart from ${takenName}.`}
                    />
                    {error && <Text role="alert" className={layout.error}>{error}</Text>}
                    <Button type="submit" fullWidth isDisabled={busy}>Join as {takenName} too</Button>
                </Form>
            </Card>
        );
    }

    return (
        <Card variant="dark">
            {preview}
            <Text muted>
                {isOpen ? 'You have been invited. Add your name to join.' : 'Names have been drawn, so joining is closed. Already in? Type your name to ask to be let back in.'}
            </Text>
            <Form onSubmit={(event) => { event.preventDefault(); submit(new FormData(event.currentTarget)); }}>
                <TextField label="Your name" name="name" isRequired autoComplete="given-name" description="A nickname is fine." />
                {error && <Text role="alert" className={layout.error}>{error}</Text>}
                <Button variant="gold" type="submit" fullWidth isDisabled={busy}>
                    {isOpen ? 'Join' : 'Ask to be let back in'} <Icon name="arrow-right" size={18} />
                </Button>
            </Form>
            <Text muted>Lost your account? <Link to="/key" className={layout.link}>Use your Santa key</Link></Text>
        </Card>
    );
}
