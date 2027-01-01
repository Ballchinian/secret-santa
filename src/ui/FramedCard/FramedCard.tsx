import type { ReactNode } from 'react';
import { Card } from '@ethannewiss/ui-react';
import styles from './FramedCard.module.css';

export function FramedCard({ children }: { children: ReactNode }) {
    return (
        <div className={styles.frame}>
            <Card variant="dark">{children}</Card>
        </div>
    );
}
