const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export const formatDate = (value: string | null): string =>
    value ? dateTimeFormatter.format(new Date(value)) : '—';

export const currency = (value: number): string =>
    currencyFormatter.format(value);
