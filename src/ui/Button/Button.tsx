import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { cx } from '../cx';
import styles from './Button.module.css';

export interface ButtonProps extends Omit<AriaButtonProps, 'className'> {
    variant?: 'primary' | 'gold' | 'quiet';
    fullWidth?: boolean;
    className?: string;
}

export function Button({ variant = 'primary', fullWidth = false, className, ...props }: ButtonProps) {
    return (
        <AriaButton
            {...props}
            data-variant={variant}
            data-full-width={fullWidth || undefined}
            className={cx(styles.button, className)}
        />
    );
}
