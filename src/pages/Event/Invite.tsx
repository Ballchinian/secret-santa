import { useState } from 'react';
import { Button, Card, Eyebrow, Heading, Icon, Text } from '@ui';

export function Invite({ code }: { code: string }) {
    const [copied, setCopied] = useState(false);

    async function copyCode() {
        await navigator.clipboard.writeText(code);
        setCopied(true);
    }

    return (
        <Card variant="dark">
            <Eyebrow>Invite code</Eyebrow>
            <Heading>{code}</Heading>
            <Text muted>Send people this code. They can type it in under Join.</Text>
            <Button variant="quiet" onPress={copyCode}>
                <Icon name={copied ? 'check' : 'copy'} size={16} /> {copied ? 'Code copied' : 'Copy invite code'}
            </Button>
        </Card>
    );
}
