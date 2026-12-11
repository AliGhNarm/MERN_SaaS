import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Copy,
  Check,
  Radio,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useBookingStore } from '@/store/useBookingStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import { useCreateBooking, useQuotePreview } from '@/hooks/useBookings';
import { formatCurrency, formatDate } from '@/lib/format';
import { ApiError } from '@/lib/api';
import type { Booking } from '@/types';
import { StepEventDetails } from './StepEventDetails';
import { StepSelection } from './StepSelection';
import { StepLogistics } from './StepLogistics';
import { StepCheckout, type CheckoutFormValues } from './StepCheckout';
import { GlassCard } from '@/components/ui/GlassCard';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { cn } from '@/lib/utils';

export const BookingWizard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { pushToast } = useUIStore();
  const booking = useBookingStore();

  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [copied, setCopied] = useState(false);

  const checkoutSchema = useMemo(
    () =>
      z.object({
        guestName: z.string().min(2, t('validation.required')),
        guestEmail: z.string().email(t('validation.invalidEmail')),
        guestPhone: z.string().min(6, t('validation.minPhone')),
        cardNumber: z.string().min(12, t('validation.required')),
        cardExpiry: z.string().min(4, t('validation.required')),
        cardCvc: z.string().min(3, t('validation.required')),
      }),
    [t]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      guestName: user?.fullName || '',
      guestEmail: user?.email || '',
      guestPhone: user?.phone || '+1 (514) 555-0199',
      cardNumber: '4242 •••• •••• 4242',
      cardExpiry: '09/29',
      cardCvc: '842',
    },
  });

  const hasSelection = booking.selectedPackages.length > 0 || booking.cartItems.length > 0;

  const quotePayload = useMemo(
    () => ({
      startDate: booking.startDate,
      endDate: booking.endDate,
      venueType: booking.venueType,
      deliveryZone: booking.deliveryZone,
      guestCount: booking.guestCount,
      whiteGloveSetup: booking.whiteGloveSetup,
      damageWaiver: booking.damageWaiver,
      packages: booking.selectedPackages.map((p) => ({
        packageId: p.packageId,
        guestTier: p.guestTier,
      })),
      items: booking.cartItems.map((i) => ({
        inventoryItemId: i.inventoryItemId,
        quantity: i.quantity,
      })),
    }),
    [
      booking.startDate,
      booking.endDate,
      booking.venueType,
      booking.deliveryZone,
      booking.guestCount,
      booking.whiteGloveSetup,
      booking.damageWaiver,
      booking.selectedPackages,
      booking.cartItems,
    ]
  );

  const { data: quote, isFetching: quoteLoading } = useQuotePreview(quotePayload, hasSelection);
  const createBooking = useCreateBooking();

  const steps = [
    t('booking.steps.details'),
    t('booking.steps.selection'),
    t('booking.steps.logistics'),
    t('booking.steps.checkout'),
  ];

  const handleNext = () => {
    if (booking.step === 0) {
      if (!booking.venueAddress.trim() || booking.venueAddress.trim().length < 5) {
        pushToast(t('validation.required') + ': ' + t('booking.eventDetails.venueAddress'), 'warning');
        return;
      }
      if (booking.endDate < booking.startDate) {
        pushToast(t('validation.invalidDates'), 'warning');
        return;
      }
    }

    if (booking.step === 1) {
      if (!hasSelection) {
        pushToast(t('booking.selection.emptyError'), 'warning');
        return;
      }
      if (quote && quote.shortages.length > 0) {
        pushToast(t('booking.selection.shortageWarning'), 'error');
        return;
      }
    }

    booking.setStep(booking.step + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onConfirm = handleSubmit(async (values) => {
    if (!hasSelection) {
      pushToast(t('booking.selection.emptyError'), 'warning');
      return;
    }

    try {
      const created = await createBooking.mutateAsync({
        ...quotePayload,
        guestName: values.guestName,
        guestEmail: values.guestEmail,
        guestPhone: values.guestPhone,
        eventType: booking.eventType,
        venueAddress: booking.venueAddress,
        deliveryWindow: booking.deliveryWindow,
        notes: booking.notes || undefined,
        paymentConfirmationToken: `tok_demo_${Date.now()}`,
      });

      setConfirmedBooking(created);
      booking.resetWizard();
      pushToast(`${t('booking.confirmation.badge')} — ${created.trackingCode}`, 'success');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : t('common.error');
      pushToast(msg, 'error');
    }
  });

  if (confirmedBooking) {
    const trackerUrl = `${window.location.origin}/track/${confirmedBooking.trackingCode}`;
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-32 pb-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="glass-strong rounded-[2rem] p-8 sm:p-12 text-center border border-champagne-400/35 shadow-2xl"
        >
          <div className="mx-auto h-16 w-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-400 mb-6">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-champagne-400/15 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-champagne-600 dark:text-champagne-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t('booking.confirmation.badge')}
          </span>

          <h1 className="mt-4 font-serif text-4xl sm:text-5xl font-semibold text-ink">
            {t('booking.confirmation.title')}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-muted max-w-lg mx-auto">
            {t('booking.confirmation.subtitle')}
          </p>

          <div className="mt-8 rounded-2xl glass-panel p-6 inline-flex flex-col items-center gap-2 border border-champagne-400/30">
            <span className="text-xs uppercase tracking-[0.22em] text-ink-subtle">
              {t('booking.confirmation.trackingCode')}
            </span>
            <span className="font-mono text-3xl sm:text-4xl font-bold gold-text tracking-wider">
              {confirmedBooking.trackingCode}
            </span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(trackerUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
              }}
              className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-champagne-400 transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? t('booking.confirmation.copied') : t('booking.confirmation.copyLink')}
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <MagneticButton
              size="lg"
              onClick={() => navigate(`/track/${confirmedBooking.trackingCode}`)}
            >
              <Radio className="h-4 w-4" />
              {t('booking.confirmation.openTracker')}
            </MagneticButton>
            {user && (
              <MagneticButton
                variant="glass"
                size="lg"
                onClick={() => navigate('/dashboard')}
              >
                {t('booking.confirmation.goToPortal')}
              </MagneticButton>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-28 pb-20">
      {/* Header */}
      <div className="max-w-3xl mb-10">
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-ink">
          {t('booking.title')}
        </h1>
        <p className="mt-2 text-base text-ink-muted">{t('booking.subtitle')}</p>
      </div>

      {/* Animated Progress Stepper */}
      <div className="mb-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {steps.map((label, idx) => {
          const isCurrent = booking.step === idx;
          const isDone = booking.step > idx;
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (idx <= booking.step) booking.setStep(idx);
              }}
              className={cn(
                'relative rounded-2xl p-3.5 text-left border transition-all flex items-center gap-3',
                isCurrent
                  ? 'border-champagne-400 bg-champagne-400/10 shadow-gold'
                  : isDone
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'glass-panel opacity-75'
              )}
            >
              <span
                className={cn(
                  'h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                  isCurrent
                    ? 'bg-gold-gradient text-obsidian'
                    : isDone
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-black/10 dark:bg-white/10 text-ink-muted'
                )}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              <span className="text-xs font-semibold text-ink truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Active Wizard Step + Sticky Live Quote Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <GlassCard strong padding="lg">
            <AnimatePresence mode="wait">
              <motion.div
                key={booking.step}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
              >
                {booking.step === 0 && <StepEventDetails />}
                {booking.step === 1 && <StepSelection quote={quote} />}
                {booking.step === 2 && <StepLogistics />}
                {booking.step === 3 && <StepCheckout register={register} errors={errors} />}
              </motion.div>
            </AnimatePresence>

            {/* Step Navigation Footer */}
            <div className="mt-8 pt-6 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-4">
              {booking.step > 0 ? (
                <MagneticButton
                  variant="glass"
                  type="button"
                  onClick={() => booking.setStep(booking.step - 1)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t('booking.actions.back')}
                </MagneticButton>
              ) : (
                <div />
              )}

              {booking.step < 3 ? (
                <MagneticButton type="button" onClick={handleNext}>
                  {t('booking.actions.next')}
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              ) : (
                <MagneticButton
                  type="button"
                  disabled={createBooking.isPending || !hasSelection || (quote?.shortages.length ?? 0) > 0}
                  onClick={onConfirm}
                >
                  {createBooking.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t('booking.checkout.processing')}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      {t('booking.checkout.confirmButton')}
                    </>
                  )}
                </MagneticButton>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Sticky Live Itemized Quote Sidebar */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <GlassCard strong padding="lg" className="border-champagne-400/20">
            <h4 className="font-serif text-2xl font-semibold text-ink">
              {t('booking.summary.title')}
            </h4>
            <p className="mt-1 text-xs text-ink-muted">
              {formatDate(booking.startDate, lang)} — {formatDate(booking.endDate, lang)}
              {quote ? ` · ${t('booking.summary.rentalDays', { days: quote.rentalDays })}` : ''}
            </p>

            <div className="mt-5 pt-5 border-t border-black/10 dark:border-white/10 space-y-3 text-sm">
              {!hasSelection ? (
                <p className="text-xs text-ink-subtle italic">{t('cart.emptyHint')}</p>
              ) : quoteLoading && !quote ? (
                <div className="flex items-center gap-2 text-xs text-ink-muted py-4">
                  <Loader2 className="h-4 w-4 animate-spin text-champagne-400" />
                  {t('booking.summary.calculating')}
                </div>
              ) : quote ? (
                <>
                  <div className="flex justify-between text-ink-muted">
                    <span>{t('booking.summary.subtotal')}</span>
                    <span className="font-medium text-ink">
                      {formatCurrency(quote.subtotal, lang)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span>{t('booking.summary.delivery')}</span>
                    <span className="font-medium text-ink">
                      {formatCurrency(quote.deliveryFee, lang)}
                    </span>
                  </div>
                  {booking.whiteGloveSetup && (
                    <div className="flex justify-between text-ink-muted">
                      <span>{t('booking.summary.whiteGlove')}</span>
                      <span className="font-medium text-ink">
                        {formatCurrency(quote.setupFee, lang)}
                      </span>
                    </div>
                  )}
                  {booking.damageWaiver && (
                    <div className="flex justify-between text-ink-muted">
                      <span>{t('booking.summary.damageWaiver')}</span>
                      <span className="font-medium text-ink">
                        {formatCurrency(quote.damageWaiverFee, lang)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-ink-muted">
                    <span>{t('booking.summary.tax')}</span>
                    <span className="font-medium text-ink">
                      {formatCurrency(quote.taxAmount, lang)}
                    </span>
                  </div>
                  <div className="flex justify-between text-emerald-500 dark:text-emerald-400">
                    <span>{t('booking.summary.deposit')}</span>
                    <span className="font-medium">
                      {formatCurrency(quote.depositAmount, lang)}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-black/10 dark:border-white/10 flex items-baseline justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      {t('booking.summary.total')}
                    </span>
                    <span className="font-serif text-3xl font-bold gold-text">
                      {formatCurrency(quote.totalAmount, lang)}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
