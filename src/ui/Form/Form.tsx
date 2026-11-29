import { Form as AriaForm, type FormProps as AriaFormProps } from 'react-aria-components';
import { cx } from '../cx';
import styles from './Form.module.css';

export interface FormProps extends Omit<AriaFormProps, 'className'> {
    className?: string;
}

export function Form({ className, ...props }: FormProps) {
    return <AriaForm {...props} className={cx(styles.form, className)} />;
}
