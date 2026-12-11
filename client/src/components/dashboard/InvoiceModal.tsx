import React from 'react';
import { useTranslation } from 'react-i18next';
import { Printer, Sparkles } from 'lucide-react';
import type { Booking } from '@/types';
import { formatCurrency, formatDate, loc } from '@/lib/format';
import { Modal } from '@/components/ui/Modal';
import { MagneticButton } from '@/components/ui/MagneticButton';

interface InvoiceModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ booking, onClose }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  if (!booking) return null;

  return (
    <Modal open={Boolean(booking)} onClose={onClose} maxWidth="4xl">
      <div className="print-only-sheet space-y-6">
        {/* Letterhead */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-black/15 dark:border-white/15">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gold-gradient flex items-center justify-center text-obsidian">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-serif text-3xl font-semibold text-ink">{t('brand.name')}</h2>
                <p className="text-[10px] uppercase tracking-[0.22em] text-champagne-500">
                  {t('brand.tagline')}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              4020 Rue Saint-Ambroise, Montréal, QC · concierge@maisoneclat.com
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs uppercase tracking-[0.2em] text-ink-subtle">
              {t('dashboard.invoice.title')}
            </span>
            <p className="mt-1 font-mono text-2xl font-bold gold-text">{booking.trackingCode}</p>
            <p className="text-xs text-ink-muted mt-0.5">
              {formatDate(booking.createdAt, lang)}
            </p>
          </div>
        </div>

        {/* Client & Event Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="glass-panel rounded-2xl p-4 space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-ink-subtle">
              {t('dashboard.invoice.issuedTo')}
            </span>
            <p className="font-semibold text-ink">{booking.guestName}</p>
            <p className="text-xs text-ink-muted">{booking.guestEmail}</p>
            <p className="text-xs text-ink-muted">{booking.guestPhone}</p>
          </div>

          <div className="glass-panel rounded-2xl p-4 space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-ink-subtle">
              {t('dashboard.invoice.eventSummary')}
            </span>
            <p className="font-semibold text-ink">
              {t(`eventTypes.${booking.eventType}`, { defaultValue: booking.eventType })} (
              {booking.guestCount} {t('common.guests')})
            </p>
            <p className="text-xs text-ink-muted">
              {formatDate(booking.startDate, lang)} — {formatDate(booking.endDate, lang)} (
              {booking.deliveryWindow})
            </p>
            <p className="text-xs text-ink-muted">{booking.venueAddress}</p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto rounded-2xl border border-black/10 dark:border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-left text-xs uppercase tracking-wider text-ink-subtle">
                <th className="py-3 px-4">{t('dashboard.invoice.itemCol')}</th>
                <th className="py-3 px-4 text-center">{t('dashboard.invoice.qtyCol')}</th>
                <th className="py-3 px-4 text-right">{t('dashboard.invoice.unitCol')}</th>
                <th className="py-3 px-4 text-right">{t('dashboard.invoice.totalCol')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {booking.items.map((line) => (
                <tr key={line.id}>
                  <td className="py-3 px-4">
                    <p className="font-medium text-ink">{loc(line.inventoryItem, 'name', lang)}</p>
                    <p className="text-[11px] text-ink-subtle">
                      {line.inventoryItem.sku}
                      {line.package ? ` · ${loc(line.package, 'name', lang)}` : ''}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-center font-mono">{line.quantity}</td>
                  <td className="py-3 px-4 text-right text-ink-muted">
                    {formatCurrency(line.unitPrice, lang)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-ink">
                    {formatCurrency(line.unitPrice * line.quantity, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-full sm:w-80 space-y-2 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>{t('booking.summary.subtotal')}</span>
              <span>{formatCurrency(booking.subtotal, lang)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>{t('booking.summary.delivery')}</span>
              <span>{formatCurrency(booking.deliveryFee, lang)}</span>
            </div>
            {booking.setupFee > 0 && (
              <div className="flex justify-between text-ink-muted">
                <span>{t('booking.summary.whiteGlove')}</span>
                <span>{formatCurrency(booking.setupFee, lang)}</span>
              </div>
            )}
            {booking.damageWaiverFee > 0 && (
              <div className="flex justify-between text-ink-muted">
                <span>{t('booking.summary.damageWaiver')}</span>
                <span>{formatCurrency(booking.damageWaiverFee, lang)}</span>
              </div>
            )}
            <div className="flex justify-between text-ink-muted">
              <span>{t('booking.summary.tax')}</span>
              <span>{formatCurrency(booking.taxAmount, lang)}</span>
            </div>
            <div className="flex justify-between text-emerald-500 dark:text-emerald-400">
              <span>{t('booking.summary.deposit')}</span>
              <span>{formatCurrency(booking.depositAmount, lang)}</span>
            </div>
            <div className="pt-3 border-t border-black/15 dark:border-white/15 flex justify-between items-baseline">
              <span className="font-semibold text-ink">{t('booking.summary.total')}</span>
              <span className="font-serif text-3xl font-bold gold-text">
                {formatCurrency(booking.totalAmount, lang)}
              </span>
            </div>
          </div>
        </div>

        {/* Print Actions */}
        <div className="pt-4 border-t border-black/10 dark:border-white/10 flex justify-end gap-3 no-print">
          <MagneticButton variant="glass" onClick={onClose}>
            {t('dashboard.invoice.close')}
          </MagneticButton>
          <MagneticButton onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {t('dashboard.invoice.printButton')}
          </MagneticButton>
        </div>
      </div>
    </Modal>
  );
};
