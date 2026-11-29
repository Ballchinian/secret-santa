import type { ReactNode } from 'react';
import { cx } from '../cx';
import styles from './Stat.module.css';

export interface StatProps {
    label: string;
    value: ReactNode;
    className?: string;
}

export function Stat({ label, value, className }: StatProps) {
    return (
        <span className={cx(styles.stat, className)}>
            <span className={styles.label}>{label}</span>
            <strong>{value}</strong>
        </span>
    );
}
