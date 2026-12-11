import React from 'react';
import { useTranslation } from 'react-i18next';
import { Truck, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { useBookingStore } from '@/store/useBookingStore';
import type { DeliveryZone } from '@/types';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/utils';

const DELIVERY_ZONES: Array<{ value: DeliveryZone; price: number }> = [
  { value: 'METRO_CORE', price: 185 },
  { value: 'GREATER_METRO', price: 340 },
  { value: 'ESTATE_REGIONAL', price: 590 },
];

const DELIVERY_WINDOWS = [
  '07:00 – 10:00',
  '08:00 – 11:00',
  '11:00 – 14:00',
  '14:00 – 17:00',
  '17:00 – 20:00',
];

export const StepLogistics: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const {
    deliveryZone,
    deliveryWindow,
    whiteGloveSetup,
    damageWaiver,
    notes,
    setEventMeta,
  } = useBookingStore();

  return (
    <div className="space-y-6">
      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
        {t('booking.logistics.heading')}
      </h3>

      {/* Delivery Zone */}
      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-2.5">
          {t('booking.logistics.deliveryZone')}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DELIVERY_ZONES.map((z) => {
            const active = deliveryZone === z.value;
            return (
              <button
                key={z.value}
                type="button"
                onClick={() => setEventMeta({ deliveryZone: z.value })}
                className={cn(
                  'rounded-2xl p-4 text-left border transition-all',
                  active
                    ? 'border-champagne-400 bg-champagne-400/10 shadow-gold'
                    : 'glass-panel hover:border-champagne-400/40'
                )}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Truck className={cn('h-4 w-4', active ? 'text-champagne-400' : 'text-ink-subtle')} />
                  <span className="text-sm font-semibold text-ink">
                    {formatCurrency(z.price, lang)}
                  </span>
                </div>
                <span className="text-xs text-ink-muted block">
                  {t(`deliveryZones.${z.value}`)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Delivery Window */}
      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-2.5">
          {t('booking.logistics.deliveryWindow')}
        </label>
        <div className="flex flex-wrap gap-2">
          {DELIVERY_WINDOWS.map((win) => (
            <button
              key={win}
              type="button"
              onClick={() => setEventMeta({ deliveryWindow: win })}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all',
                deliveryWindow === win
                  ? 'bg-gold-gradient text-obsidian shadow-sm'
                  : 'glass-panel text-ink-muted hover:text-ink'
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              {win}
            </button>
          ))}
        </div>
      </div>

      {/* Premium Add-On Toggles */}
      <div className="space-y-3">
        <label
          onClick={() => setEventMeta({ whiteGloveSetup: !whiteGloveSetup })}
          className={cn(
            'cursor-pointer rounded-2xl p-5 border flex items-start justify-between gap-4 transition-all',
            whiteGloveSetup
              ? 'border-champagne-400 bg-champagne-400/10'
              : 'glass-panel hover:border-champagne-400/30'
          )}
        >
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-champagne-400/15 text-champagne-400 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                {t('booking.logistics.whiteGloveTitle')}
              </p>
              <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                {t('booking.logistics.whiteGloveDesc')}
              </p>
            </div>
          </div>
          <div
            className={cn(
              'h-6 w-11 rounded-full p-0.5 transition-colors shrink-0 mt-1',
              whiteGloveSetup ? 'bg-champagne-400' : 'bg-black/20 dark:bg-white/15'
            )}
          >
            <div
              className={cn(
                'h-5 w-5 rounded-full bg-white shadow transition-transform',
                whiteGloveSetup ? 'translate-x-5' : 'translate-x-0'
              )}
            />
          </div>
        </label>

        <label
          onClick={() => setEventMeta({ damageWaiver: !damageWaiver })}
          className={cn(
            'cursor-pointer rounded-2xl p-5 border flex items-start justify-between gap-4 transition-all',
            damageWaiver
              ? 'border-emerald-400/70 bg-emerald-500/10'
              : 'glass-panel hover:border-champagne-400/30'
          )}
        >
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                {t('booking.logistics.damageWaiverTitle')}
              </p>
              <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                {t('booking.logistics.damageWaiverDesc')}
              </p>
            </div>
          </div>
          <div
            className={cn(
              'h-6 w-11 rounded-full p-0.5 transition-colors shrink-0 mt-1',
              damageWaiver ? 'bg-emerald-400' : 'bg-black/20 dark:bg-white/15'
            )}
          >
            <div
              className={cn(
                'h-5 w-5 rounded-full bg-white shadow transition-transform',
                damageWaiver ? 'translate-x-5' : 'translate-x-0'
              )}
            />
          </div>
        </label>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
          {t('booking.logistics.notesLabel')}
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setEventMeta({ notes: e.target.value })}
          placeholder={t('booking.logistics.notesPlaceholder')}
          className="luxury-input resize-none"
        />
      </div>
    </div>
  );
};
