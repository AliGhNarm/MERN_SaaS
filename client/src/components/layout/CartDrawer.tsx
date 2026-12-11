import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Trash2, Plus, Minus, Calendar, Sparkles, ArrowRight } from 'lucide-react';
import { useUIStore } from '@/store/useUIStore';
import { useBookingStore } from '@/store/useBookingStore';
import { formatCurrency, formatDate, loc } from '@/lib/format';
import { MagneticButton } from '@/components/ui/MagneticButton';

export const CartDrawer: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { isCartOpen, closeCart } = useUIStore();
  const {
    startDate,
    endDate,
    selectedPackages,
    cartItems,
    removePackage,
    setItemQuantity,
    removeItem,
    clearSelection,
    setStep,
  } = useBookingStore();

  const lang = i18n.language;

  const estimatedPackagesTotal = selectedPackages.reduce((sum, p) => {
    const scale = Math.max(0.5, p.guestTier / Math.max(1, p.snapshot.recommendedGuests));
    return sum + Math.round(p.snapshot.basePrice * scale);
  }, 0);

  const estimatedItemsTotal = cartItems.reduce(
    (sum, i) => sum + i.snapshot.pricePerDay * i.quantity,
    0
  );

  const estimatedSubtotal = estimatedPackagesTotal + estimatedItemsTotal;
  const isEmpty = selectedPackages.length === 0 && cartItems.length === 0;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-obsidian/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-md h-full glass-strong border-l border-black/10 dark:border-white/10 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-ink">{t('cart.title')}</h3>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                  <Calendar className="h-3.5 w-3.5 text-champagne-400" />
                  <span>
                    {formatDate(startDate, lang)} — {formatDate(endDate, lang)}
                  </span>
                </div>
              </div>
              <button
                onClick={closeCart}
                className="rounded-xl p-2 text-ink-muted hover:text-ink hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {isEmpty ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="h-14 w-14 rounded-2xl bg-champagne-400/10 border border-champagne-400/30 flex items-center justify-center text-champagne-400 mb-4">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <p className="font-serif text-xl text-ink">{t('cart.empty')}</p>
                  <p className="mt-2 text-sm text-ink-muted max-w-xs">{t('cart.emptyHint')}</p>
                </div>
              ) : (
                <>
                  {selectedPackages.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-500 dark:text-champagne-300">
                        {t('cart.packagesHeading')}
                      </h4>
                      {selectedPackages.map((pkg) => {
                        const scale = Math.max(
                          0.5,
                          pkg.guestTier / Math.max(1, pkg.snapshot.recommendedGuests)
                        );
                        const est = Math.round(pkg.snapshot.basePrice * scale);
                        return (
                          <div
                            key={pkg.packageId}
                            className="glass-panel rounded-xl p-3 flex items-center gap-3"
                          >
                            <img
                              src={pkg.snapshot.imageUrl}
                              alt={loc(pkg.snapshot, 'name', lang)}
                              className="h-14 w-14 rounded-lg object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-ink truncate">
                                {loc(pkg.snapshot, 'name', lang)}
                              </p>
                              <p className="text-xs text-ink-muted">
                                {t('cart.guestsTier', { count: pkg.guestTier })}
                              </p>
                              <p className="text-xs font-semibold text-champagne-500 dark:text-champagne-300 mt-0.5">
                                {formatCurrency(est, lang)}
                              </p>
                            </div>
                            <button
                              onClick={() => removePackage(pkg.packageId)}
                              className="p-2 text-ink-subtle hover:text-rose-400 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {cartItems.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-500 dark:text-champagne-300">
                        {t('cart.itemsHeading')}
                      </h4>
                      {cartItems.map((item) => (
                        <div
                          key={item.inventoryItemId}
                          className="glass-panel rounded-xl p-3 flex items-center gap-3"
                        >
                          <img
                            src={item.snapshot.imageUrl}
                            alt={loc(item.snapshot, 'name', lang)}
                            className="h-14 w-14 rounded-lg object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-ink truncate">
                              {loc(item.snapshot, 'name', lang)}
                            </p>
                            <p className="text-xs text-champagne-500 dark:text-champagne-300">
                              {formatCurrency(item.snapshot.pricePerDay, lang)} {t('catalog.perDay')}
                            </p>
                            <div className="mt-2 flex items-center gap-2">
                              <button
                                onClick={() =>
                                  setItemQuantity(item.inventoryItemId, item.quantity - 1)
                                }
                                className="h-6 w-6 rounded-md glass-panel flex items-center justify-center text-ink"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-semibold w-6 text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  setItemQuantity(item.inventoryItemId, item.quantity + 1)
                                }
                                className="h-6 w-6 rounded-md glass-panel flex items-center justify-center text-ink"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => removeItem(item.inventoryItemId)}
                            className="p-2 text-ink-subtle hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            {!isEmpty && (
              <div className="p-6 border-t border-black/10 dark:border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-ink-muted">{t('cart.estimatedSubtotal')}</span>
                  <span className="font-serif text-2xl font-semibold text-ink">
                    {formatCurrency(estimatedSubtotal, lang)}
                  </span>
                </div>
                <MagneticButton
                  className="w-full"
                  size="lg"
                  onClick={() => {
                    closeCart();
                    setStep(0);
                    navigate('/book');
                  }}
                >
                  {t('cart.proceedToBook')}
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
                <button
                  onClick={clearSelection}
                  className="w-full text-center text-xs text-ink-subtle hover:text-rose-400 transition-colors"
                >
                  {t('cart.clearAll')}
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
