import {
    TextField as AriaTextField,
    Label,
    Input,
    TextArea,
    FieldError,
    Text,
    type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { cx } from '../cx';
import styles from './TextField.module.css';

export interface TextFieldProps extends Omit<AriaTextFieldProps, 'className'> {
    label?: string;
    placeholder?: string;
    description?: string;
    optional?: boolean;
    multiline?: boolean;
    className?: string;
}

export function TextField({
    label,
    placeholder,
    description,
    optional = false,
    multiline = false,
    className,
    ...props
}: TextFieldProps) {
    return (
        <AriaTextField {...props} className={cx(styles.field, className)}>
            {label && (
                <Label className={styles.label}>
                    {label}
                    {optional && <span className={styles.optional}> (optional)</span>}
                </Label>
            )}

            {multiline
                ? <TextArea className={styles.input} placeholder={placeholder} rows={4} />
                : <Input className={styles.input} placeholder={placeholder} />}

            {description && <Text slot="description" className={styles.description}>{description}</Text>}
            <FieldError className={styles.error} />
        </AriaTextField>
    );
}
