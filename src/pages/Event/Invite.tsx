import { useState } from 'react';
import { Button, Card, Eyebrow, Heading, Icon, Text } from '@ui';

export function Invite({ code }: { code: string }) {
    const [copied, setCopied] = useState(false);

    async function copyLink() {
        await navigator.clipboard.writeText(`${location.origin}/e/${code}`);
        setCopied(true);
    }

    return (
        <Card variant="dark">
            <Eyebrow>Invite code</Eyebrow>
            <Heading>{code}</Heading>
            <Text muted>Send people the link. It works as the invite and the event page.</Text>
            <Button variant="quiet" onPress={copyLink}>
                <Icon name={copied ? 'check' : 'copy'} size={16} /> {copied ? 'Link copied' : 'Copy link'}
            </Button>
        </Card>
    );
}
