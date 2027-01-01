import { Card, Form, QuietText, SubmitButton, TextField } from '@ethannewiss/ui-react';
import { Heading, Icon } from '@ui';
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
                <QuietText>Type the invite code, or paste the link you were sent.</QuietText>
                <Form onSubmit={(event) => {
                    event.preventDefault();
                    navigate(`/e/${codeFrom(String(new FormData(event.currentTarget).get('code')))}`);
                }}>
                    <TextField label="Invite code" name="code" isRequired autoComplete="off" placeholder="e.g. N69SAZ" />
                    <SubmitButton variant="secondary" fullWidth>Continue <Icon name="arrow-right" size={18} /></SubmitButton>
                </Form>
            </Card>
        </Page>
    );
}

export default Join;
