import type { HTMLAttributes } from 'react';
import { cx } from '../cx';
import styles from './Eyebrow.module.css';

export function Eyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
    return <p {...props} className={cx(styles.eyebrow, className)} />;
}
