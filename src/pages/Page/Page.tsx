import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo, Snow } from '@ui';
import { cx } from '../../ui/cx';
import styles from './Page.module.css';

interface PageProps {
    children: ReactNode;
    snow?: boolean;
    wide?: boolean;
}

export function Page({ children, snow = false, wide = false }: PageProps) {
    return (
        <main className={styles.page}>
            {snow && <Snow />}
            <Link to="/hub" className={styles.logo}><Logo /></Link>
            <div className={cx(styles.content, wide && styles.wide)}>{children}</div>
        </main>
    );
}
