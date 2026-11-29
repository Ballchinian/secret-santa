import type { HTMLAttributes } from 'react';
import { cx } from '../cx';
import styles from './Badge.module.css';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    tone?: 'berry' | 'gold' | 'forest';
}

export function Badge({ tone = 'forest', className, ...props }: BadgeProps) {
    return <span {...props} data-tone={tone} className={cx(styles.badge, className)} />;
}
