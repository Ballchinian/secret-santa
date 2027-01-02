import { useState } from 'react';
import { Button, Card, QuietText } from '@ethannewiss/ui-react';
import { Eyebrow, Heading, Icon } from '@ui';

export function Invite({ code }: { code: string }) {
    const [copied, setCopied] = useState(false);

    async function copyCode() {
        await navigator.clipboard.writeText(code);
        setCopied(true);
    }

    return (
        <Card variant="dark">
            <hgroup>
                <Eyebrow>Invite code</Eyebrow>
                <Heading>{code}</Heading>
            </hgroup>
            <QuietText>Send people this code. They can type it in under Join.</QuietText>
            <Button variant="outline" onPress={copyCode}>
                <Icon name={copied ? 'check' : 'copy'} size={16} /> {copied ? 'Code copied' : 'Copy invite code'}
            </Button>
        </Card>
    );
}
