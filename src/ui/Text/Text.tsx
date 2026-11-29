import type { HTMLAttributes } from 'react';
import { cx } from '../cx';
import styles from './Text.module.css';

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
    muted?: boolean;
}

export function Text({ muted = false, className, ...props }: TextProps) {
    return <p {...props} data-muted={muted || undefined} className={cx(styles.text, className)} />;
}
