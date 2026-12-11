import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { BookingStatus } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const ACTIVE_LIFECYCLE_STAGES: BookingStatus[] = [
  'CONFIRMED',
  'PREPPING',
  'DISPATCHED',
  'SETUP_COMPLETE',
  'EVENT_ACTIVE',
  'PICKUP_SCHEDULED',
  'COMPLETED',
];

export const STATUS_COLORS: Record<
  BookingStatus,
  { badge: string; dot: string; border: string; ring: string }
> = {
  CONFIRMED: {
    badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30 dark:text-sky-300',
    dot: 'bg-sky-400',
    border: 'border-sky-500/30',
    ring: 'ring-sky-400/30',
  },
  PREPPING: {
    badge: 'bg-amber-500/15 text-amber-600 border-amber-500/30 dark:text-amber-300',
    dot: 'bg-amber-400',
    border: 'border-amber-500/30',
    ring: 'ring-amber-400/30',
  },
  DISPATCHED: {
    badge: 'bg-champagne-400/15 text-champagne-600 border-champagne-400/40 dark:text-champagne-300',
    dot: 'bg-champagne-400',
    border: 'border-champagne-400/40',
    ring: 'ring-champagne-400/30',
  },
  SETUP_COMPLETE: {
    badge: 'bg-indigo-500/15 text-indigo-600 border-indigo-500/30 dark:text-indigo-300',
    dot: 'bg-indigo-400',
    border: 'border-indigo-500/30',
    ring: 'ring-indigo-400/30',
  },
  EVENT_ACTIVE: {
    badge: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:text-emerald-300',
    dot: 'bg-emerald-400',
    border: 'border-emerald-500/30',
    ring: 'ring-emerald-400/30',
  },
  PICKUP_SCHEDULED: {
    badge: 'bg-purple-500/15 text-purple-600 border-purple-500/30 dark:text-purple-300',
    dot: 'bg-purple-400',
    border: 'border-purple-500/30',
    ring: 'ring-purple-400/30',
  },
  COMPLETED: {
    badge: 'bg-teal-500/15 text-teal-600 border-teal-500/30 dark:text-teal-300',
    dot: 'bg-teal-400',
    border: 'border-teal-500/30',
    ring: 'ring-teal-400/30',
  },
  CANCELLED: {
    badge: 'bg-rose-500/15 text-rose-600 border-rose-500/30 dark:text-rose-300',
    dot: 'bg-rose-400',
    border: 'border-rose-500/30',
    ring: 'ring-rose-400/30',
  },
};

export function getFutureDateISO(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}
