import type { HTMLAttributes } from 'react';
import { cx } from '../cx';
import styles from './Heading.module.css';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
    level?: 1 | 2 | 3;
}

export function Heading({ level = 2, className, ...props }: HeadingProps) {
    const Tag = `h${level}` as const;
    return <Tag {...props} className={cx(styles.heading, className)} />;
}

export function Accent({ className, ...props }: HTMLAttributes<HTMLElement>) {
    return <em {...props} className={cx(styles.accent, className)} />;
}
