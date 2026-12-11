import React from 'react';
import { useTranslation } from 'react-i18next';
import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { CreditCard, Lock, ShieldCheck } from 'lucide-react';

export interface CheckoutFormValues {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
}

interface StepCheckoutProps {
  register: UseFormRegister<CheckoutFormValues>;
  errors: FieldErrors<CheckoutFormValues>;
}

export const StepCheckout: React.FC<StepCheckoutProps> = ({ register, errors }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
        {t('booking.checkout.heading')}
      </h3>

      {/* Client Contact Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
            {t('booking.checkout.fullName')}
          </label>
          <input {...register('guestName')} className="luxury-input" />
          {errors.guestName && (
            <p className="mt-1 text-xs text-rose-400">{errors.guestName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
            {t('booking.checkout.email')}
          </label>
          <input type="email" {...register('guestEmail')} className="luxury-input" />
          {errors.guestEmail && (
            <p className="mt-1 text-xs text-rose-400">{errors.guestEmail.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-ink-muted mb-1.5">
            {t('booking.checkout.phone')}
          </label>
          <input type="tel" {...register('guestPhone')} className="luxury-input" />
          {errors.guestPhone && (
            <p className="mt-1 text-xs text-rose-400">{errors.guestPhone.message}</p>
          )}
        </div>
      </div>

      {/* Mock Stripe Payment Authorization UI */}
      <div className="rounded-2xl glass-panel border border-champagne-400/25 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <CreditCard className="h-4 w-4 text-champagne-400" />
            {t('booking.checkout.paymentHeading')}
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-500 dark:text-emerald-400">
            <Lock className="h-3 w-3" />
            256-bit TLS
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-[11px] uppercase tracking-wider text-ink-subtle mb-1">
              {t('booking.checkout.cardNumber')}
            </label>
            <input {...register('cardNumber')} className="luxury-input font-mono" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-ink-subtle mb-1">
              {t('booking.checkout.cardExpiry')}
            </label>
            <input {...register('cardExpiry')} className="luxury-input font-mono" />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-ink-subtle mb-1">
              {t('booking.checkout.cardCvc')}
            </label>
            <input {...register('cardCvc')} className="luxury-input font-mono" />
          </div>
        </div>

        <p className="flex items-center gap-2 text-xs text-ink-muted">
          <ShieldCheck className="h-4 w-4 text-champagne-400 shrink-0" />
          {t('booking.checkout.cardNotice')}
        </p>
      </div>
    </div>
  );
};
