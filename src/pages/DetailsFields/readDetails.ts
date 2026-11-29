import type { Currency, Details } from '../../../shared/types';

export function readDetails(form: FormData): Details {
    const text = (field: string) => String(form.get(field) ?? '').trim();
    return {
        name: text('name'),
        date: text('date'),
        budget: text('budget') === '' ? null : Number(text('budget')),
        currency: text('currency') as Currency,
        theme: text('theme'),
        location: text('location'),
    };
}
