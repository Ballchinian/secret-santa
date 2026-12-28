import { Eyebrow, FramedCard, Heading, ActionCard, Accent, Logo, Icon, Snow } from '@ui';
import { Link, useNavigate } from 'react-router';
import styles from './Start.module.css';
import Garland from './Garland';

function Start() {
    const navigate = useNavigate();

    return (
        <main className={styles.page}>
            <Snow />
            <Garland />
            <Link to="/hub" className={styles.logoLink}><Logo /></Link>
            <section className={styles.grid}>
                <Heading level={1}>Secret Santa without <Accent>Emails</Accent></Heading>
                <FramedCard>
                    <hgroup>
                        <Eyebrow>Start here</Eyebrow>
                        <Heading>Your festive circle</Heading>
                    </hgroup>
                    <div className={styles.actions}>
                        <ActionCard title="Create a Secret Santa" description="You set the rules" onPress={() => navigate('/create')} icon={<Icon name="arrow-right" size={18} />} />
                        <ActionCard variant="outline" title="Join an exchange" description="Bring your invite code" onPress={() => navigate('/join')} icon={<Icon name="users" size={26} />} />
                    </div>
                </FramedCard>
            </section>
            <Garland flip className={styles.bottomLights} />
        </main>
    );
}

export default Start;
