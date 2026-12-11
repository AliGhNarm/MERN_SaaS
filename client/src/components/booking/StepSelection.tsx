import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Plus, Minus, Search, AlertTriangle, Sparkles } from 'lucide-react';
import { useBookingStore } from '@/store/useBookingStore';
import { useCatalogItems, useCategories, usePackages } from '@/hooks/useCatalog';
import { formatCurrency, loc } from '@/lib/format';
import type { QuoteSummary } from '@/types';
import { cn } from '@/lib/utils';

interface StepSelectionProps {
  quote?: QuoteSummary;
}

export const StepSelection: React.FC<StepSelectionProps> = ({ quote }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [tab, setTab] = useState<'packages' | 'items'>('packages');
  const [categoryId, setCategoryId] = useState('');
  const [search, setSearch] = useState('');

  const {
    startDate,
    endDate,
    guestCount,
    selectedPackages,
    cartItems,
    togglePackage,
    updatePackageTier,
    addItem,
    setItemQuantity,
  } = useBookingStore();

  const { data: packages = [] } = usePackages({ startDate, endDate });
  const { data: categories = [] } = useCategories();
  const { data: items = [] } = useCatalogItems({
    categoryId: categoryId || undefined,
    search: search.trim() || undefined,
    startDate,
    endDate,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
          {t('booking.selection.heading')}
        </h3>
        {quote && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-500 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t('booking.selection.liveStockReady', { days: quote.rentalDays })}
          </span>
        )}
      </div>

      {/* Stock Shortage Alert */}
      {quote && quote.shortages.length > 0 && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-500 dark:text-rose-300">
          <div className="flex items-center gap-2 font-semibold mb-1.5">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {t('booking.selection.shortageWarning')}
          </div>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            {quote.shortages.map((s) => (
              <li key={s.inventoryItemId}>
                {t('booking.selection.shortageDetail', {
                  name: loc(s, 'name', lang),
                  requested: s.requested,
                  available: s.available,
                })}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sub-tabs */}
      <div className="inline-flex rounded-2xl glass-panel p-1 gap-1">
        <button
          type="button"
          onClick={() => setTab('packages')}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-semibold transition-all',
            tab === 'packages'
              ? 'bg-gold-gradient text-obsidian shadow-sm'
              : 'text-ink-muted hover:text-ink'
          )}
        >
          {t('booking.selection.packagesTab')} ({selectedPackages.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('items')}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-semibold transition-all',
            tab === 'items'
              ? 'bg-gold-gradient text-obsidian shadow-sm'
              : 'text-ink-muted hover:text-ink'
          )}
        >
          {t('booking.selection.itemsTab')} ({cartItems.reduce((s, i) => s + i.quantity, 0)})
        </button>
      </div>

      {tab === 'packages' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {packages.map((pkg) => {
            const selected = selectedPackages.find((p) => p.packageId === pkg.id);
            const activeTier = selected?.guestTier || guestCount || pkg.recommendedGuests;
            const scale = Math.max(0.5, activeTier / Math.max(1, pkg.recommendedGuests));
            const estPrice = Math.round(pkg.basePrice * scale);

            return (
              <div
                key={pkg.id}
                className={cn(
                  'rounded-2xl overflow-hidden glass-panel border transition-all flex flex-col',
                  selected ? 'border-champagne-400 shadow-gold' : 'border-black/10 dark:border-white/10'
                )}
              >
                <div className="relative h-36">
                  <img
                    src={pkg.imageUrl}
                    alt={loc(pkg, 'name', lang)}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <h4 className="font-serif text-xl font-semibold">{loc(pkg, 'name', lang)}</h4>
                    <p className="text-[11px] text-white/75 line-clamp-1">
                      {loc(pkg, 'tagline', lang)}
                    </p>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  {selected && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-ink-muted">{t('packages.guestsLabel')}:</span>
                      <div className="flex gap-1">
                        {[50, 100, 150, 200].map((tier) => (
                          <button
                            key={tier}
                            type="button"
                            onClick={() => updatePackageTier(pkg.id, tier)}
                            className={cn(
                              'px-2 py-1 rounded-lg font-semibold text-[11px]',
                              selected.guestTier === tier
                                ? 'bg-gold-gradient text-obsidian'
                                : 'glass-panel text-ink-muted'
                            )}
                          >
                            {tier}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="font-serif text-2xl font-semibold text-ink">
                      {formatCurrency(estPrice, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePackage(pkg, guestCount)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all',
                        selected
                          ? 'bg-emerald-500 text-obsidian'
                          : 'bg-gold-gradient text-obsidian hover:brightness-110'
                      )}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      {selected ? t('packages.addedToBooking') : t('packages.selectPackage')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="luxury-input sm:w-56"
            >
              <option value="" className="bg-charcoal text-white">
                {t('catalog.allCategories')}
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id} className="bg-charcoal text-white">
                  {loc(c, 'name', lang)}
                </option>
              ))}
            </select>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('catalog.searchPlaceholder')}
                className="luxury-input pl-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-1">
            {items.map((item) => {
              const available = item.availableQuantity ?? item.totalQuantity;
              const inCart = cartItems.find((c) => c.inventoryItemId === item.id);
              const qty = inCart?.quantity || 0;

              return (
                <div
                  key={item.id}
                  className={cn(
                    'glass-panel rounded-2xl p-3.5 flex items-center gap-3.5 border',
                    qty > 0 ? 'border-champagne-400/60' : 'border-black/10 dark:border-white/10'
                  )}
                >
                  <img
                    src={item.imageUrl}
                    alt={loc(item, 'name', lang)}
                    className="h-16 w-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">
                      {loc(item, 'name', lang)}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs">
                      <span className="font-semibold text-champagne-500 dark:text-champagne-300">
                        {formatCurrency(item.pricePerDay, lang)}
                        {t('catalog.perDay')}
                      </span>
                      <span
                        className={cn(
                          'text-[11px]',
                          available <= 0 ? 'text-rose-400' : 'text-emerald-500 dark:text-emerald-400'
                        )}
                      >
                        · {t('catalog.inStock', { count: available })}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      {qty > 0 ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setItemQuantity(item.id, qty - 1)}
                            className="h-7 w-7 rounded-lg glass-panel flex items-center justify-center"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <input
                            type="number"
                            min={0}
                            max={available}
                            value={qty}
                            onChange={(e) =>
                              setItemQuantity(
                                item.id,
                                Math.min(available, Math.max(0, Number(e.target.value) || 0))
                              )
                            }
                            className="w-14 text-center text-xs font-semibold rounded-lg py-1 bg-black/5 dark:bg-white/10 border border-white/10"
                          />
                          <button
                            type="button"
                            disabled={qty >= available}
                            onClick={() => setItemQuantity(item.id, Math.min(available, qty + 1))}
                            className="h-7 w-7 rounded-lg glass-panel flex items-center justify-center disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={available <= 0}
                          onClick={() => addItem(item, 1)}
                          className="inline-flex items-center gap-1 rounded-lg bg-gold-gradient px-3 py-1.5 text-[11px] font-semibold text-obsidian disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                          {t('catalog.addToCart')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
