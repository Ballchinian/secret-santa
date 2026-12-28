import type { HTMLAttributes } from 'react';
import { cx } from '../cx';
import styles from './Text.module.css';

export function Text({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
    return <p {...props} className={cx(styles.text, className)} />;
}
