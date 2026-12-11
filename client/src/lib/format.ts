import type { Lang } from '@/types';

export function getLocaleCode(lang: string): string {
  return lang.startsWith('fr') ? 'fr-CA' : 'en-US';
}

export function formatCurrency(amount: number, lang: string): string {
  const locale = getLocaleCode(lang);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatDate(dateInput: string | Date, lang: string, includeTime = false): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '';
  const locale = getLocaleCode(lang);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date);
}

export function formatMonthLabel(yearMonth: string, lang: string): string {
  const [y, m] = yearMonth.split('-').map(Number);
  if (!y || !m) return yearMonth;
  const d = new Date(Date.UTC(y, m - 1, 15));
  return new Intl.DateTimeFormat(getLocaleCode(lang), {
    month: 'short',
    year: '2-digit',
  }).format(d);
}

export function loc<T extends object>(
  record: T | null | undefined,
  fieldBase: string,
  lang: string
): string {
  if (!record) return '';
  const isFr = lang.startsWith('fr');
  const keyPrimary = `${fieldBase}${isFr ? 'Fr' : 'En'}` as keyof T;
  const keyFallback = `${fieldBase}${isFr ? 'En' : 'Fr'}` as keyof T;
  const val = record[keyPrimary] ?? record[keyFallback];
  return typeof val === 'string' ? val : '';
}

export function normalizeLang(lang: string): Lang {
  return lang.startsWith('fr') ? 'fr' : 'en';
}
