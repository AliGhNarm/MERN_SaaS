import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Search, Plus, Check, Calendar, ShieldCheck, Sparkles } from 'lucide-react';
import { useCatalogItems, useCategories } from '@/hooks/useCatalog';
import { useBookingStore } from '@/store/useBookingStore';
import { useUIStore } from '@/store/useUIStore';
import { formatCurrency, formatDate, loc } from '@/lib/format';
import { cn } from '@/lib/utils';

export const CatalogSection: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  const { startDate, endDate, cartItems, addItem } = useBookingStore();
  const { pushToast } = useUIStore();

  const { data: categories = [] } = useCategories();
  const { data: items = [], isLoading } = useCatalogItems({
    categoryId: selectedCategory || undefined,
    search: search.trim() || undefined,
    startDate,
    endDate,
  });

  return (
    <section id="catalog" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-champagne-500 dark:text-champagne-300">
              <Sparkles className="h-3.5 w-3.5" />
              {t('catalog.eyebrow')}
            </span>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-medium text-ink">
              {t('catalog.title')}
            </h2>
            <p className="mt-3 text-base text-ink-muted leading-relaxed">
              {t('catalog.subtitle')}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl glass-panel px-4 py-2.5 text-xs text-ink-muted self-start lg:self-auto">
            <Calendar className="h-4 w-4 text-champagne-400" />
            <span>
              {t('catalog.showingDates', {
                start: formatDate(startDate, lang),
                end: formatDate(endDate, lang),
              })}
            </span>
          </div>
        </div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center mb-10">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory('')}
              className={cn(
                'shrink-0 px-4 py-2 rounded-xl text-xs font-semibold transition-all',
                selectedCategory === ''
                  ? 'bg-gold-gradient text-obsidian shadow-sm'
                  : 'glass-panel text-ink-muted hover:text-ink'
              )}
            >
              {t('catalog.allCategories')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  'shrink-0 px-4 py-2 rounded-xl text-xs font-semibold transition-all',
                  selectedCategory === cat.id
                    ? 'bg-gold-gradient text-obsidian shadow-sm'
                    : 'glass-panel text-ink-muted hover:text-ink'
                )}
              >
                {loc(cat, 'name', lang)}
              </button>
            ))}
          </div>

          <div className="relative md:w-80 shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('catalog.searchPlaceholder')}
              className="luxury-input pl-10"
            />
          </div>
        </div>

        {/* Catalog Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-96 rounded-3xl glass-panel animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center">
            <p className="font-serif text-2xl text-ink">{t('catalog.emptyTitle')}</p>
            <p className="mt-2 text-sm text-ink-muted">{t('catalog.emptySubtitle')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => {
              const available = item.availableQuantity ?? item.totalQuantity;
              const inCart = cartItems.find((c) => c.inventoryItemId === item.id);
              const isOut = available <= 0;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  className="group glass-panel glass-panel-hover rounded-3xl overflow-hidden flex flex-col"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={loc(item, 'name', lang)}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />

                    {/* Category Pill */}
                    {item.category && (
                      <span className="absolute top-3.5 left-3.5 rounded-full bg-obsidian/70 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-champagne-200">
                        {loc(item.category, 'name', lang)}
                      </span>
                    )}

                    {/* Live Availability Pill */}
                    <span
                      className={cn(
                        'absolute top-3.5 right-3.5 rounded-full backdrop-blur-md border px-3 py-1 text-[11px] font-semibold',
                        isOut
                          ? 'bg-rose-500/25 text-rose-100 border-rose-400/40'
                          : available < 5
                            ? 'bg-amber-500/25 text-amber-100 border-amber-400/40'
                            : 'bg-emerald-500/25 text-emerald-100 border-emerald-400/40'
                      )}
                    >
                      {isOut
                        ? t('catalog.outOfStock')
                        : t('catalog.inStock', { count: available })}
                    </span>

                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                      <span className="text-[11px] font-mono text-white/75">{item.sku}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-white/80">
                        <ShieldCheck className="h-3.5 w-3.5 text-champagne-300" />
                        {t('catalog.deposit')}: {formatCurrency(item.securityDeposit, lang)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-serif text-2xl font-semibold text-ink leading-snug">
                      {loc(item, 'name', lang)}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-ink-muted line-clamp-2 flex-1">
                      {loc(item, 'description', lang)}
                    </p>

                    <div className="mt-5 pt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-3">
                      <div>
                        <span className="font-serif text-2xl font-semibold text-ink">
                          {formatCurrency(item.pricePerDay, lang)}
                        </span>
                        <span className="text-xs text-ink-subtle ml-1">{t('catalog.perDay')}</span>
                      </div>

                      <button
                        disabled={isOut}
                        onClick={() => {
                          addItem(item, 1);
                          pushToast(`${loc(item, 'name', lang)} — ${t('catalog.added')}`);
                        }}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed',
                          inCart
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/35 hover:bg-emerald-500/25'
                            : 'bg-gold-gradient text-obsidian hover:brightness-110'
                        )}
                      >
                        {inCart ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            {t('catalog.added')} ({inCart.quantity})
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            {t('catalog.addToCart')}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
