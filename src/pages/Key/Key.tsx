import { useEffect, useEffectEvent, useState } from 'react';
import { Link } from 'react-router';
import { renderSVG } from 'uqr';
import { Button, Card, Eyebrow, Form, Heading, Icon, Text, TextField } from '@ui';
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
                <Text muted>This device doesn't have a key yet. You get one when you create or join an exchange.</Text>
            )}

            <Card>
                <Heading>Use a key from another device</Heading>
                <Form onSubmit={(event) => { event.preventDefault(); signInWith(String(new FormData(event.currentTarget).get('key'))); }}>
                    <input type="text" name="username" value="Secret Santa" autoComplete="username" readOnly hidden />
                    <TextField label="Your five words" name="key" isRequired autoComplete="current-password" placeholder="cocoa mitten pine otter bell" />
                    {error && <Text role="alert" className={layout.error}>{error}</Text>}
                    <Button type="submit" isDisabled={busy}>Use this key</Button>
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
        <Card variant="framed">
            <Eyebrow>Keep this safe, like a password</Eyebrow>
            <p className={styles.words}>{words}</p>
            <div className={layout.row}>
                <Button variant="quiet" onPress={copy}>
                    <Icon name={copied ? 'check' : 'copy'} size={16} /> {copied ? 'Copied' : 'Copy words'}
                </Button>
            </div>

            <img className={styles.qr} src={qrCode} alt="QR code that signs you in on another device" />
            <Text muted>Scan this with your phone, or open your key link on another device.</Text>

            {savedToPasswords ? (
                <Text>Your browser should offer to save it now.</Text>
            ) : (
                <form className={styles.save} onSubmit={(event) => { event.preventDefault(); setSavedToPasswords(true); }}>
                    <input type="text" name="username" value="Secret Santa" autoComplete="username" readOnly hidden />
                    <input type="password" name="password" value={secretKey} autoComplete="new-password" readOnly hidden />
                    <Button type="submit" variant="gold">Save to my passwords</Button>
                </form>
            )}

            <Button variant="quiet" isDisabled={busy} onPress={replaceKey}>Get a new key</Button>
            {error && <Text role="alert" className={layout.error}>{error}</Text>}
        </Card>
    );
}

export default Key;
