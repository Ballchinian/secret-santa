import { Button, Card, Eyebrow, Form, Heading, Icon, Text, TextField } from '@ui';
import { useNavigate } from 'react-router';
import { api } from '../../api';
import { useAction } from '../../useApi';
import { DetailsFields } from '../DetailsFields/DetailsFields';
import { readDetails } from '../DetailsFields/readDetails';
import { Page } from '../Page/Page';
import layout from '../Page/Page.module.css';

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
                <Eyebrow>New exchange</Eyebrow>
                <Heading>Create a Secret Santa</Heading>
                <Form onSubmit={(event) => { event.preventDefault(); create(new FormData(event.currentTarget)); }}>
                    <TextField label="Your name" name="yourName" isRequired autoComplete="given-name" placeholder="e.g. Ethan" description="A nickname is fine." />
                    <DetailsFields />
                    {error && <Text role="alert" className={layout.error}>{error}</Text>}
                    <Button type="submit" fullWidth isDisabled={busy}>Create exchange <Icon name="arrow-right" size={18} /></Button>
                </Form>
            </Card>
            <Text muted>No email needed. Everything is deleted 30 days after the exchange.</Text>
        </Page>
    );
}

export default Create;
