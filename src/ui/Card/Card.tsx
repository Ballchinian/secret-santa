import type { HTMLAttributes } from 'react';
import { cx } from '../cx';
import styles from './Card.module.css';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
    variant?: 'light' | 'dark' | 'framed';
}

export function Card({ variant = 'light', className, ...props }: CardProps) {
    return <div {...props} data-variant={variant} className={cx(styles.card, className)} />;
}
