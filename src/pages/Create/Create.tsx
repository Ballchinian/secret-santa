import { Card, Form, SubmitButton, TextField } from '@ethannewiss/ui-react';
import { Heading, Icon } from '@ui';
import { useNavigate } from 'react-router';
import { api } from '../../api';
import { useAction } from '../../useApi';
import { DetailsFields } from '../DetailsFields/DetailsFields';
import { readDetails } from '../DetailsFields/readDetails';
import { Page } from '../Page/Page';

function Create() {
    const navigate = useNavigate();
    const { run, busy, error } = useAction();

    function create(form: FormData) {
        return run(async () => {
            const body = { ...readDetails(form), yourName: String(form.get('yourName')).trim() };
            const { code } = await api<{ code: string }>('POST', '/events', body);
            navigate(`/e/${code}`);
        });
    }

    return (
        <Page>
            <Card>
                <Heading>Create a Secret Santa</Heading>
                <Form errors={{ form: error }} isPending={busy} onSubmit={(event) => { event.preventDefault(); create(new FormData(event.currentTarget)); }}>
                    <TextField label="Your name" name="yourName" isRequired autoComplete="given-name" placeholder="A nickname is fine" />
                    <DetailsFields />
                    <SubmitButton fullWidth>Create exchange <Icon name="arrow-right" size={18} /></SubmitButton>
                </Form>
            </Card>
        </Page>
    );
}

export default Create;
