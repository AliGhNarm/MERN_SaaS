import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Users, MapPin, Building2, Trees, Layers } from 'lucide-react';
import { useBookingStore } from '@/store/useBookingStore';
import { useAuthStore } from '@/store/useAuthStore';
import type { VenueType } from '@/types';
import { cn } from '@/lib/utils';

const EVENT_TYPE_KEYS = [
  'Luxury Wedding',
  'Corporate Gala',
  'Garden Soirée',
  'Brand Launch',
  'Private Milestone Dinner',
  'Fashion Cocktail',
  'Estate Reception',
];

const VENUE_OPTIONS: Array<{ value: VenueType; icon: React.ReactNode }> = [
  { value: 'INDOOR', icon: <Building2 className="h-4 w-4" /> },
  { value: 'OUTDOOR_GRASS', icon: <Trees className="h-4 w-4" /> },
  { value: 'OUTDOOR_PAVED', icon: <Layers className="h-4 w-4" /> },
];

export const StepEventDetails: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const {
    startDate,
    endDate,
    eventType,
    guestCount,
    venueType,
    venueAddress,
    setDates,
    setEventMeta,
  } = useBookingStore();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
          {t('booking.eventDetails.heading')}
        </h3>
      </div>

      {/* Dates & Event Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
            {t('booking.eventDetails.startDate')}
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-champagne-400" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setDates(e.target.value, endDate)}
              className="luxury-input pl-10"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
            {t('booking.eventDetails.endDate')}
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-champagne-400" />
            <input
              type="date"
              min={startDate}
              value={endDate}
              onChange={(e) => setDates(startDate, e.target.value)}
              className="luxury-input pl-10"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
            {t('booking.eventDetails.eventType')}
          </label>
          <select
            value={eventType}
            onChange={(e) => setEventMeta({ eventType: e.target.value })}
            className="luxury-input"
          >
            {EVENT_TYPE_KEYS.map((key) => (
              <option key={key} value={key} className="bg-charcoal text-white">
                {t(`eventTypes.${key}`)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
            {t('booking.eventDetails.guestCount')}
          </label>
          <div className="relative">
            <Users className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-champagne-400" />
            <input
              type="number"
              min={10}
              max={1500}
              step={10}
              value={guestCount}
              onChange={(e) =>
                setEventMeta({ guestCount: Math.max(10, Number(e.target.value) || 50) })
              }
              className="luxury-input pl-10"
            />
          </div>
        </div>
      </div>

      {/* Venue Setting (Affects tent staking/weighting) */}
      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-2.5">
          {t('booking.eventDetails.venueType')}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {VENUE_OPTIONS.map((opt) => {
            const active = venueType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setEventMeta({ venueType: opt.value })}
                className={cn(
                  'rounded-2xl p-4 text-left border transition-all flex flex-col gap-2',
                  active
                    ? 'border-champagne-400 bg-champagne-400/10 text-ink shadow-gold'
                    : 'glass-panel text-ink-muted hover:text-ink'
                )}
              >
                <span className={active ? 'text-champagne-400' : 'text-ink-subtle'}>
                  {opt.icon}
                </span>
                <span className="text-xs font-semibold leading-snug">
                  {t(`venueTypes.${opt.value}`)}
                </span>
              </button>
            );
          })}
        </div>
        {venueType === 'OUTDOOR_GRASS' && (
          <p className="mt-2 text-xs text-champagne-600 dark:text-champagne-300">
            {t('booking.eventDetails.outdoorGrassNote')}
          </p>
        )}
        {venueType === 'OUTDOOR_PAVED' && (
          <p className="mt-2 text-xs text-champagne-600 dark:text-champagne-300">
            {t('booking.eventDetails.outdoorPavedNote')}
          </p>
        )}
      </div>

      {/* Saved Venues Quick-Select for logged-in users */}
      {user && user.savedAddresses && user.savedAddresses.length > 0 && (
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-2">
            {t('booking.eventDetails.savedAddresses')}
          </label>
          <div className="flex flex-wrap gap-2">
            {user.savedAddresses.map((addr) => (
              <button
                key={addr.id}
                type="button"
                onClick={() =>
                  setEventMeta({
                    venueAddress: addr.address,
                    venueType: addr.venueType,
                    deliveryZone: addr.deliveryZone,
                  })
                }
                className="rounded-xl glass-panel hover:border-champagne-400/60 px-3.5 py-2 text-xs text-ink flex items-center gap-1.5 transition-colors"
              >
                <MapPin className="h-3.5 w-3.5 text-champagne-400" />
                {addr.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Venue Address */}
      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
          {t('booking.eventDetails.venueAddress')}
        </label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-champagne-400" />
          <input
            type="text"
            value={venueAddress}
            onChange={(e) => setEventMeta({ venueAddress: e.target.value })}
            placeholder={t('booking.eventDetails.venueAddressPlaceholder')}
            className="luxury-input pl-10"
          />
        </div>
      </div>
    </div>
  );
};
