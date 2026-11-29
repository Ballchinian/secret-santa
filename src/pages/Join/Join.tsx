import { Button, Card, Form, Heading, Icon, Text, TextField } from '@ui';
import { useNavigate } from 'react-router';
import { Page } from '../Page/Page';

function codeFrom(typed: string) {
    const withoutQuery = typed.trim().split(/[?#]/)[0];
    return (withoutQuery.split('/').filter(Boolean).pop() ?? '').toUpperCase();
}

function Join() {
    const navigate = useNavigate();

    return (
        <Page>
            <Card variant="dark">
                <Heading>Join an exchange</Heading>
                <Text muted>Type the invite code, or paste the link you were sent.</Text>
                <Form onSubmit={(event) => {
                    event.preventDefault();
                    navigate(`/e/${codeFrom(String(new FormData(event.currentTarget).get('code')))}`);
                }}>
                    <TextField label="Invite code" name="code" isRequired autoComplete="off" placeholder="e.g. N69SAZ" />
                    <Button variant="gold" type="submit" fullWidth>Continue <Icon name="arrow-right" size={18} /></Button>
                </Form>
            </Card>
        </Page>
    );
}

export default Join;
