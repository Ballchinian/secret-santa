import { useEffect, useEffectEvent, useState } from 'react';
import { Link } from 'react-router';
import { renderSVG } from 'uqr';
import { Button, Card, Form, FormError, QuietText, SubmitButton, TextField } from '@ethannewiss/ui-react';
import { Eyebrow, FramedCard, Heading, Icon, Text } from '@ui';
import { api } from '../../api';
import { useAction, useApi } from '../../useApi';
import { Page } from '../Page/Page';
import layout from '../Page/Page.module.css';
import styles from './Key.module.css';

function keyLink(key: string) {
    return `${location.origin}/key#${key}`;
}

function Key() {
    const { data, refresh } = useApi<{ key: string | null }>('/key');
    const { run, busy, error } = useAction(refresh);
    const [welcomeBack, setWelcomeBack] = useState(false);

    const signInWith = (key: string) => run(async () => {
        await api('POST', '/key/use', { key });
        setWelcomeBack(true);
    });
    const signInFromLink = useEffectEvent(signInWith);

    useEffect(() => {
        const keyFromLink = location.hash.slice(1);
        if (!keyFromLink) return;
        history.replaceState(null, '', location.pathname);
        signInFromLink(keyFromLink);
    }, []);

    return (
        <Page>
            <Heading level={1}>Your Santa key</Heading>
            {welcomeBack && (
                <Card variant="dark">
                    <Heading>Welcome back</Heading>
                    <Text>This device now has your key. <Link to="/hub" className={layout.link}>Go to your exchanges</Link></Text>
                </Card>
            )}
            {data?.key ? <KeyCard secretKey={data.key} refresh={refresh} /> : data && (
                <QuietText>This device doesn't have a key yet. You get one when you create or join an exchange.</QuietText>
            )}

            <Card>
                <Heading>Use a key from another device</Heading>
                <Form errors={{ form: error }} isPending={busy} onSubmit={(event) => { event.preventDefault(); signInWith(String(new FormData(event.currentTarget).get('key'))); }}>
                    <input type="text" name="username" value="Secret Santa" autoComplete="username" readOnly hidden />
                    <TextField label="Your five words" name="key" isRequired autoComplete="current-password" placeholder="cocoa mitten pine otter bell" />
                    <SubmitButton fullWidth>Use this key</SubmitButton>
                </Form>
            </Card>
        </Page>
    );
}

function KeyCard({ secretKey, refresh }: { secretKey: string; refresh: () => Promise<void> }) {
    const [copied, setCopied] = useState(false);
    const [savedToPasswords, setSavedToPasswords] = useState(false);
    const { run, busy, error } = useAction(refresh);
    const words = secretKey.replaceAll('-', ' ');
    const qrCode = `data:image/svg+xml;utf8,${encodeURIComponent(renderSVG(keyLink(secretKey)))}`;

    async function copy() {
        await navigator.clipboard.writeText(words);
        setCopied(true);
    }

    function replaceKey() {
        if (!confirm('Get a new key? Every other device using your old key will be signed out.')) return;
        run(() => api('POST', '/key/new'));
    }

    return (
        <FramedCard>
            <Eyebrow>To sign in to other devices</Eyebrow>
            <p className={styles.words}>{words}</p>
            <Button variant="outline" onPress={copy}>
                <Icon name={copied ? 'check' : 'copy'} size={16} /> {copied ? 'Copied' : 'Copy words'}
            </Button>

            <img className={styles.qr} src={qrCode} alt="QR code that signs you in on another device" />
            <QuietText>Scan this with your phone, or open your key link on another device.</QuietText>

            {savedToPasswords ? (
                <Text>Your browser should offer to save it now.</Text>
            ) : (
                <Form onSubmit={(event) => { event.preventDefault(); setSavedToPasswords(true); }}>
                    <input type="text" name="username" value="Secret Santa" autoComplete="username" readOnly hidden />
                    <input type="password" name="password" value={secretKey} autoComplete="new-password" readOnly hidden />
                    <SubmitButton variant="secondary">Save to my passwords</SubmitButton>
                </Form>
            )}

            <Button variant="link" isDisabled={busy} onPress={replaceKey}>Get a new key</Button>
            <FormError>{error}</FormError>
        </FramedCard>
    );
}

export default Key;
