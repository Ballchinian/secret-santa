import { useState } from 'react';
import { Card, Checkbox, CheckboxGroup, Form, QuietText, SubmitButton, TextField } from '@ethannewiss/ui-react';
import { Eyebrow, Heading } from '@ui';
import { maxExclusions, MIN_OPTIONS } from '../../../shared/rules';
import type { MemberView } from '../../../shared/types';
import { api } from '../../api';
import { useAction } from '../../useApi';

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

    function pick(ids: string[]) {
        setSaved(false);
        setPicked(ids);
    }

    function save(form: FormData) {
        return run(async () => {
            await api('PUT', `/events/${view.code}/me`, { hints: String(form.get('hints')), exclusions });
            setSaved(true);
        });
    }

    return (
        <Card>
            <hgroup>
                <Eyebrow>Me</Eyebrow>
                <Heading>{view.me.name}</Heading>
            </hgroup>
            <Form errors={{ form: error }} isPending={busy} onSubmit={(event) => { event.preventDefault(); save(new FormData(event.currentTarget)); }}>
                <TextField
                    label="Gift hints"
                    name="hints"
                    isOptional
                    multiline
                    defaultValue={view.me.hints}
                    onChange={() => setSaved(false)}
                    placeholder="Sizes, things you love, things you'd rather not get"
                    description="Only the person who draws you sees these."
                />

                {canExclude && (
                    <CheckboxGroup
                        label="I'd rather not draw"
                        description={`Private. You need to leave at least ${MIN_OPTIONS} people you could draw.`}
                        value={exclusions}
                        onChange={pick}
                    >
                        {others.map((member) => (
                            <Checkbox
                                key={member.id}
                                value={member.id}
                                isDisabled={!exclusions.includes(member.id) && exclusions.length >= limit}
                            >
                                {member.name}
                            </Checkbox>
                        ))}
                    </CheckboxGroup>
                )}

                {view.me.exclusionsWillBeIgnored && (
                    <QuietText>Only 1 person is left that you could draw, so your exclusions will be ignored in the draw.</QuietText>
                )}
                <SubmitButton fullWidth>{saved ? 'Saved' : 'Save'}</SubmitButton>
            </Form>
        </Card>
    );
}
