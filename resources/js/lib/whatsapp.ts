export function whatsappUrl(phone: string, message: string): string {
    const digits = phone.replace(/\D+/g, '');

    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function toDateOnly(value: string): string {
    return value.slice(0, 10);
}

export function formatEventDate(date: string): string {
    const [year, month, day] = toDateOnly(date)
        .split('-')
        .map((part) => Number(part));

    const formatted = new Intl.DateTimeFormat('es-MX', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(year, month - 1, day));

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatAmount(amount: string | number): string {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(Number(amount));
}
