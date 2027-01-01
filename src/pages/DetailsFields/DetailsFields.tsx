import { Select, TextField } from '@ethannewiss/ui-react';
import type { Currency, Details } from '../../../shared/types';
import styles from './DetailsFields.module.css';

const CURRENCIES: Currency[] = ['£', '$', '€'];
const CURRENCY_OPTIONS = CURRENCIES.map((currency) => ({ id: currency, label: currency }));

function isWholeNumber(value: string) {
    return /^\d*$/.test(value.trim()) || 'Use a whole number, like 20.';
}

export function DetailsFields({ initial }: { initial?: Details }) {
    return (
        <>
            <TextField label="Exchange name" name="name" isRequired defaultValue={initial?.name} placeholder="e.g. Socially deprived" />
            <TextField label="Planned meetup date" name="date" type="date" isRequired defaultValue={initial?.date} />
            <div className={styles.budget}>
                <Select label="Currency" name="currency" options={CURRENCY_OPTIONS} defaultValue={initial?.currency ?? '£'} />
                <TextField
                    label="Budget"
                    name="budget"
                    isOptional
                    inputMode="numeric"
                    validate={isWholeNumber}
                    defaultValue={initial?.budget?.toString()}
                    placeholder="20"
                />
            </div>
            <TextField label="Theme" name="theme" isOptional defaultValue={initial?.theme} placeholder="e.g. books, cutlery" />
            <TextField label="Location" name="location" isOptional defaultValue={initial?.location} placeholder="e.g. Leon's house" />
        </>
    );
}
