import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo, Snow } from '@ui';
import styles from './Page.module.css';

export function Page({ children, snow = false }: { children: ReactNode; snow?: boolean }) {
    return (
        <main className={styles.page}>
            {snow && <Snow />}
            <Link to="/hub" className={styles.logo}><Logo /></Link>
            <div className={styles.content}>{children}</div>
        </main>
    );
}
