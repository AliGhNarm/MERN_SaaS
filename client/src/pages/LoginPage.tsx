import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, Shield, User as UserIcon, Loader2 } from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import type { User } from '@/types';
import { GlassCard } from '@/components/ui/GlassCard';
import { MagneticButton } from '@/components/ui/MagneticButton';

interface AuthFormValues {
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
}

export const LoginPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { setSession } = useAuthStore();
  const { pushToast } = useUIStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [submitting, setSubmitting] = useState(false);

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().email(t('validation.invalidEmail')),
        password: z.string().min(mode === 'register' ? 8 : 1, t('validation.minPassword')),
        fullName:
          mode === 'register'
            ? z.string().min(2, t('validation.required'))
            : z.string().optional(),
        phone: z.string().optional(),
      }),
    [mode, t]
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', fullName: '', phone: '' },
  });

  const fillDemo = (type: 'admin' | 'client') => {
    setMode('login');
    if (type === 'admin') {
      setValue('email', 'admin@maisoneclat.com', { shouldValidate: true });
      setValue('password', 'Admin123!', { shouldValidate: true });
    } else {
      setValue('email', 'client@maisoneclat.com', { shouldValidate: true });
      setValue('password', 'Client123!', { shouldValidate: true });
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        mode === 'login'
          ? { email: values.email, password: values.password }
          : {
              email: values.email,
              password: values.password,
              fullName: values.fullName,
              phone: values.phone || undefined,
              preferredLang: i18n.language.startsWith('fr') ? 'fr' : 'en',
            };

      const res = await apiRequest<{ user: User; accessToken: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      setSession(res.user, res.accessToken);
      if (res.user.preferredLang) {
        i18n.changeLanguage(res.user.preferredLang);
      }

      const from = (location.state as { from?: string } | null)?.from;
      if (from) {
        navigate(from, { replace: true });
      } else if (res.user.role === 'ADMIN' || res.user.role === 'STAFF') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : t('common.error');
      pushToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <main className="min-h-[85vh] flex items-center justify-center px-4 pt-28 pb-16">
      <div className="w-full max-w-md space-y-5">
        <GlassCard strong padding="lg" className="border-champagne-400/25 shadow-2xl">
          <div className="text-center mb-6">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-gold-gradient flex items-center justify-center text-obsidian shadow-gold mb-4">
              <Sparkles className="h-6 w-6" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink">
              {mode === 'login' ? t('auth.signInTitle') : t('auth.registerTitle')}
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              {mode === 'login' ? t('auth.signInSubtitle') : t('auth.registerSubtitle')}
            </p>
          </div>

          {/* Quick-Fill Showcase Demo Accounts */}
          <div className="mb-6 rounded-2xl glass-panel p-4 border border-champagne-400/25 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne-600 dark:text-champagne-300 text-center">
              {t('auth.demoTitle')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="rounded-xl glass-strong hover:border-champagne-400 px-3 py-2 text-xs font-semibold text-ink flex items-center justify-center gap-1.5 transition-colors"
              >
                <Shield className="h-3.5 w-3.5 text-champagne-400" />
                {t('auth.demoAdmin')}
              </button>
              <button
                type="button"
                onClick={() => fillDemo('client')}
                className="rounded-xl glass-strong hover:border-champagne-400 px-3 py-2 text-xs font-semibold text-ink flex items-center justify-center gap-1.5 transition-colors"
              >
                <UserIcon className="h-3.5 w-3.5 text-champagne-400" />
                {t('auth.demoClient')}
              </button>
            </div>
            <p className="text-[11px] text-ink-subtle text-center">{t('auth.demoHint')}</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                    {t('auth.fullName')}
                  </label>
                  <input {...register('fullName')} className="luxury-input" />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-rose-400">{errors.fullName.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                    {t('auth.phone')}
                  </label>
                  <input {...register('phone')} className="luxury-input" />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('auth.email')}
              </label>
              <input type="email" {...register('email')} className="luxury-input" />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                {t('auth.password')}
              </label>
              <input type="password" {...register('password')} className="luxury-input" />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
              )}
            </div>

            <MagneticButton type="submit" disabled={submitting} size="lg" className="w-full mt-2">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === 'login' ? t('auth.signInButton') : t('auth.registerButton')}
            </MagneticButton>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-xs text-ink-muted hover:text-champagne-400 transition-colors"
            >
              {mode === 'login' ? t('auth.switchToRegister') : t('auth.switchToLogin')}
            </button>
          </div>
        </GlassCard>
      </div>
    </main>
  );
};
