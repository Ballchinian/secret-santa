import type { ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { cx } from '../cx';
import styles from './ActionCard.module.css';

export interface ActionCardProps extends Omit<AriaButtonProps, 'className' | 'children'> {
    title: string;
    description?: string;
    icon?: ReactNode;
    variant?: 'light' | 'outline';
    className?: string;
}

export function ActionCard({ title, description, icon, variant = 'light', className, ...props }: ActionCardProps) {
    return (
        <AriaButton {...props} data-variant={variant} className={cx(styles.action, className)}>
            <span className={styles.text}>
                <span className={styles.title}>{title}</span>
                {description && <span className={styles.description}>{description}</span>}
            </span>
            {icon && <span className={styles.icon}>{icon}</span>}
        </AriaButton>
    );
}
