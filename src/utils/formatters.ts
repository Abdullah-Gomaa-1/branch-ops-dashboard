import type { CurrencyCode } from '../types/operations.types';

export const USD_TO_EGP_RATE = 50;

export function convertFromEgp(
  amountInEgp: number,
  currency: CurrencyCode = 'EGP'
): number {
  if (!Number.isFinite(amountInEgp)) return 0;
  if (currency === 'USD') {
    return amountInEgp / USD_TO_EGP_RATE;
  }
  return amountInEgp;
}

export function formatCurrency(
  amountInEgp: number,
  currency: CurrencyCode = 'EGP'
): string {
  const converted = convertFromEgp(amountInEgp, currency);
  const fractionDigits = currency === 'USD' ? 2 : 0;

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'USD' ? 2 : 0,
    maximumFractionDigits: fractionDigits,
  }).format(converted);
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function exportToCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const escapeCell = (value: string | number) => {
    const str = String(value ?? '');
    const escaped = str.replace(/"/g, '""');
    return /[",\n]/.test(escaped) ? `"${escaped}"` : escaped;
  };

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const blob = new Blob([csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}