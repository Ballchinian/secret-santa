import type { Currency } from '../shared/types';

const DAY_MS = 24 * 60 * 60 * 1000;

function middayOn(isoDate: string) {
    return new Date(`${isoDate}T12:00:00`);
}

function dayNumber(date: Date) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

export function formatDate(isoDate: string) {
    return middayOn(isoDate).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

export function daysUntil(isoDate: string) {
    const days = dayNumber(middayOn(isoDate)) - dayNumber(new Date());
    if (days < 0) return 'Ended';
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
}

export function formatMoney(amount: number, currency: Currency) {
    return `${currency}${amount}`;
}

export function formatBudget(budget: number | null, currency: Currency) {
    return budget === null ? 'No limit' : formatMoney(budget, currency);
}
