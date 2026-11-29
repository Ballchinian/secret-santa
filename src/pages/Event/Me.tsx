import { useState } from 'react';
import { Button, Card, Eyebrow, Form, Heading, Text, TextField } from '@ui';
import { maxExclusions, MIN_OPTIONS } from '../../../shared/rules';
import type { MemberView } from '../../../shared/types';
import { api } from '../../api';
import { useAction } from '../../useApi';
import layout from '../Page/Page.module.css';
import styles from './Event.module.css';

interface MeProps {
    view: MemberView;
    refresh: () => Promise<void>;
}

export function Me({ view, refresh }: MeProps) {
    const [picked, setPicked] = useState(view.me.exclusions);
    const [saved, setSaved] = useState(false);
    const { run, busy, error } = useAction(refresh);

    const others = view.members.filter((m) => m.id !== view.me.id);
    const exclusions = picked.filter((id) => others.some((m) => m.id === id));
    const limit = maxExclusions(view.members.length);
    const canExclude = view.status === 'waiting' && (limit > 0 || exclusions.length > 0);

    function toggle(id: string) {
        setSaved(false);
        setPicked(exclusions.includes(id) ? exclusions.filter((other) => other !== id) : [...exclusions, id]);
    }

    function save(form: FormData) {
        return run(async () => {
            await api('PUT', `/events/${view.code}/me`, { hints: String(form.get('hints')), exclusions });
            setSaved(true);
        });
    }

    return (
        <Card>
            <Eyebrow>Me</Eyebrow>
            <Heading>{view.me.name}</Heading>
            <Form onSubmit={(event) => { event.preventDefault(); save(new FormData(event.currentTarget)); }}>
                <TextField
                    label="Gift hints"
                    name="hints"
                    optional
                    multiline
                    defaultValue={view.me.hints}
                    onChange={() => setSaved(false)}
                    placeholder="Sizes, things you love, things you'd rather not get..."
                    description="Only the person who draws you sees these."
                />

                {canExclude && (
                    <fieldset className={styles.exclusions}>
                        <legend className={styles.legend}>I'd rather not draw</legend>
                        {others.map((member) => (
                            <label key={member.id} className={styles.checkbox}>
                                <input
                                    type="checkbox"
                                    checked={exclusions.includes(member.id)}
                                    disabled={!exclusions.includes(member.id) && exclusions.length >= limit}
                                    onChange={() => toggle(member.id)}
                                />
                                {member.name}
                            </label>
                        ))}
                        <Text muted>Private. You need to leave at least {MIN_OPTIONS} people you could draw.</Text>
                    </fieldset>
                )}

                {view.me.exclusionsWillBeIgnored && (
                    <Text muted>Only 1 person is left that you could draw, so your exclusions will be ignored in the draw.</Text>
                )}
                {error && <Text role="alert" className={layout.error}>{error}</Text>}
                <Button type="submit" isDisabled={busy}>{saved ? 'Saved' : 'Save'}</Button>
            </Form>
        </Card>
    );
}
