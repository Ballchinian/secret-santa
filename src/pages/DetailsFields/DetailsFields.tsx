import { TextField } from '@ui';
import type { Currency, Details } from '../../../shared/types';
import styles from './DetailsFields.module.css';

const CURRENCIES: Currency[] = ['£', '$', '€'];

function isWholeNumber(value: string) {
    return /^\d*$/.test(value.trim()) || 'Use a whole number, like 20.';
}

export function DetailsFields({ initial }: { initial?: Details }) {
    return (
        <>
            <TextField label="Exchange name" name="name" isRequired defaultValue={initial?.name} placeholder="e.g. Socially deprived" />
            <TextField label="Planned meetup date" name="date" type="date" isRequired defaultValue={initial?.date} />
            <div className={styles.budget}>
                <label className={styles.currency}>
                    <span className={styles.label}>Currency</span>
                    <select name="currency" defaultValue={initial?.currency ?? '£'} className={styles.select}>
                        {CURRENCIES.map((currency) => <option key={currency}>{currency}</option>)}
                    </select>
                </label>
                <TextField
                    label="Budget"
                    name="budget"
                    optional
                    inputMode="numeric"
                    validate={isWholeNumber}
                    defaultValue={initial?.budget?.toString()}
                    placeholder="20"
                />
            </div>
            <TextField label="Theme" name="theme" optional defaultValue={initial?.theme} placeholder="Books, the colour white, cutlery..." />
            <TextField label="Location" name="location" optional defaultValue={initial?.location} placeholder="e.g. Leon's house" />
        </>
    );
}
