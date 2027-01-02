import { Button, Card, Form, QuietText, SubmitButton, TextField } from '@ethannewiss/ui-react';
import {
    ActionCard, Accent, Avatar, Badge, Divider, Eyebrow, FramedCard, Heading,
    Icon, Logo, MemberTile, Stat, Text,
} from '@ui';
import styles from './Styleguide.module.css';

function Styleguide() {
    return (
        <main className={styles.page}>
            <Logo />

            <section className={styles.section}>
                <Eyebrow>Typography</Eyebrow>
                <Heading level={1}>Make gifting<br />feel <Accent>magical</Accent>.</Heading>
                <Heading level={2}>Heading level 2</Heading>
                <Heading level={3}>Heading level 3</Heading>
                <Text>Gather your people, share a hint or two, and let the festive matchmaking begin.</Text>
                <QuietText>Muted text</QuietText>
            </section>

            <section className={styles.section}>
                <Eyebrow>Buttons</Eyebrow>
                <div className={styles.row}>
                    <Button>Create exchange <Icon name="arrow-right" size={18} /></Button>
                    <Button variant="secondary">Draw names</Button>
                    <Button variant="link"><Icon name="arrow-left" size={16} /> Back</Button>
                    <Button isDisabled>Disabled</Button>
                </div>
            </section>

            <section className={styles.section}>
                <Eyebrow>Badges and avatars</Eyebrow>
                <div className={styles.row}>
                    <Badge tone="gold">Vote waiting</Badge>
                    <Badge tone="forest">Drawn</Badge>
                    <Badge tone="berry">Organiser</Badge>
                </div>
                <div className={styles.row}>
                    <Avatar name="Maya" />
                    <Avatar name="Sam" />
                    <Avatar name="Leo" />
                </div>
            </section>

            <section className={styles.grid}>
                <FramedCard>
                    <hgroup>
                        <Eyebrow>Start here</Eyebrow>
                        <Heading>Your festive circle</Heading>
                    </hgroup>
                    <div className={styles.stack}>
                        <ActionCard title="Create a Secret Santa" description="You set the rules" icon={<Icon name="arrow-right" size={18} />} />
                        <ActionCard variant="outline" title="Join an exchange" description="Bring your invite code" icon={<Icon name="users" size={22} />} />
                    </div>
                </FramedCard>

                <Card variant="dark">
                    <hgroup>
                        <Eyebrow>Invite code</Eyebrow>
                        <Heading>N69SAZ</Heading>
                    </hgroup>
                    <Button variant="outline"><Icon name="copy" size={16} /> Copy code</Button>
                    <Divider />
                    <Button variant="secondary" fullWidth isDisabled>Draw names</Button>
                    <QuietText>You need at least 3 people</QuietText>
                </Card>

                <Card variant="dark">
                    <Heading>Join an exchange</Heading>
                    <Form>
                        <TextField label="Invite code" placeholder="e.g. N69SAZ" isRequired />
                        <SubmitButton variant="secondary" fullWidth>Join <Icon name="arrow-right" size={18} /></SubmitButton>
                    </Form>
                </Card>

                <Card>
                    <div className={styles.between}>
                        <Heading>Who's in</Heading>
                        <Badge>2 people</Badge>
                    </div>
                    <div className={styles.members}>
                        <MemberTile name="Maya" role="Organiser" />
                        <MemberTile name="Sam" action={<Button variant="quiet" aria-label="Remove Sam"><Icon name="x" size={16} /></Button>} />
                    </div>
                    <Divider />
                    <div className={styles.row}>
                        <Stat label="Budget" value="£20" />
                        <Stat label="People" value="2" />
                    </div>
                </Card>

                <Card>
                    <hgroup>
                        <Eyebrow>Me</Eyebrow>
                        <Heading>Your gift hints</Heading>
                    </hgroup>
                    <Form>
                        <TextField label="Your name" placeholder="e.g. Maya" isRequired />
                        <TextField label="Gift hints" isOptional multiline placeholder="e.g. books, pottery, ugly shirts" />
                        <SubmitButton fullWidth>Save <Icon name="check" size={18} /></SubmitButton>
                    </Form>
                </Card>
            </section>
        </main>
    );
}

export default Styleguide;
