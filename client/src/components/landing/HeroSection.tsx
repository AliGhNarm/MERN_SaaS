import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Calendar, Users, Sparkles, ArrowRight, Radio, CheckCircle2 } from 'lucide-react';
import { useBookingStore } from '@/store/useBookingStore';
import { MagneticButton } from '@/components/ui/MagneticButton';

gsap.registerPlugin(ScrollTrigger);

const EVENT_TYPE_KEYS = [
  'Luxury Wedding',
  'Corporate Gala',
  'Garden Soirée',
  'Brand Launch',
  'Private Milestone Dinner',
  'Fashion Cocktail',
  'Estate Reception',
];

export const HeroSection: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const heroRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const { startDate, endDate, eventType, guestCount, setEventMeta, setDates } = useBookingStore();

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Staggered editorial hero entrance
      gsap.from('.hero-reveal', {
        y: 36,
        opacity: 0,
        duration: 0.95,
        stagger: 0.11,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      // Subtle parallax background photography on scroll
      if (bgRef.current) {
        gsap.to(bgRef.current, {
          yPercent: 18,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Smooth GSAP number counters
      const counterEls = gsap.utils.toArray<HTMLElement>('.metric-counter');
      counterEls.forEach((el) => {
        const target = parseFloat(el.dataset.target || '0');
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.8,
          delay: 0.35,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${obj.val.toLocaleString(undefined, {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })}${suffix}`;
          },
        });
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleQuickCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const catalogEl = document.getElementById('packages');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative min-h-[96vh] flex items-center pt-28 pb-20 overflow-hidden"
    >
      {/* Editorial Parallax Backdrop */}
      <div ref={bgRef} className="absolute inset-0 -z-20 scale-105">
        <img
          src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=2000&q=85"
          alt="Maison Éclat Luxury Reception"
          className="h-full w-full object-cover opacity-30 dark:opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-alabaster/75 via-alabaster/80 to-alabaster dark:from-obsidian/70 dark:via-obsidian/75 dark:to-obsidian" />
      </div>

      {/* Ambient Champagne Glow Orbs */}
      <div className="pointer-events-none absolute -top-20 left-1/4 h-96 w-96 rounded-full bg-champagne-400/15 blur-[130px] -z-10" />
      <div className="pointer-events-none absolute bottom-10 right-1/5 h-80 w-80 rounded-full bg-rosequartz/20 dark:bg-rosequartz/10 blur-[120px] -z-10" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 w-full">
        <div className="max-w-4xl mx-auto text-center">
          {/* Eyebrow Pill */}
          <div className="hero-reveal inline-flex items-center gap-2 rounded-full glass-panel px-4 py-1.5 text-xs uppercase tracking-[0.24em] text-champagne-600 dark:text-champagne-300 mb-6">
            <Sparkles className="h-3.5 w-3.5 text-champagne-400" />
            {t('hero.eyebrow')}
          </div>

          {/* Editorial Headline */}
          <h1 className="hero-reveal font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-medium leading-[1.03] tracking-tight text-ink">
            {t('hero.titleLine1')}{' '}
            <span className="italic gold-text font-semibold">{t('hero.titleAccent')}</span>{' '}
            {t('hero.titleLine2')}
          </h1>

          {/* Subtitle */}
          <p className="hero-reveal mt-6 mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-ink-muted">
            {t('hero.subtitle')}
          </p>

          {/* Primary CTAs */}
          <div className="hero-reveal mt-8 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton size="lg" onClick={() => navigate('/book')}>
              {t('hero.ctaPrimary')}
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
            <MagneticButton
              variant="glass"
              size="lg"
              onClick={() => navigate('/track/ME-2026-1001')}
            >
              <Radio className="h-4 w-4 text-champagne-400" />
              {t('hero.ctaSecondary')}
            </MagneticButton>
          </div>
        </div>

        {/* Quick Check Event Date Availability Glass Bar */}
        <form
          onSubmit={handleQuickCheck}
          className="hero-reveal mt-12 mx-auto max-w-5xl glass-strong rounded-3xl p-5 sm:p-6 shadow-2xl border border-champagne-400/20"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-600 dark:text-champagne-300">
              {t('hero.quickSearch.title')}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-500 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t('hero.quickSearch.availableBanner')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-ink-subtle mb-1.5">
                {t('hero.quickSearch.startDate')}
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-champagne-400" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setDates(e.target.value, endDate)}
                  className="luxury-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-ink-subtle mb-1.5">
                {t('hero.quickSearch.endDate')}
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-champagne-400" />
                <input
                  type="date"
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setDates(startDate, e.target.value)}
                  className="luxury-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-ink-subtle mb-1.5">
                {t('hero.quickSearch.eventType')}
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
              <label className="block text-[11px] uppercase tracking-wider text-ink-subtle mb-1.5">
                {t('hero.quickSearch.guests')}
              </label>
              <div className="relative">
                <Users className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-champagne-400" />
                <input
                  type="number"
                  min={20}
                  max={1000}
                  step={10}
                  value={guestCount}
                  onChange={(e) =>
                    setEventMeta({ guestCount: Math.max(20, Number(e.target.value) || 50) })
                  }
                  className="luxury-input pl-9"
                />
              </div>
            </div>

            <div className="flex items-end">
              <MagneticButton type="submit" className="w-full h-[46px]">
                {t('hero.quickSearch.checkButton')}
              </MagneticButton>
            </div>
          </div>
        </form>

        {/* Social Proof Metrics with GSAP Counters */}
        <div className="hero-reveal mt-12 mx-auto max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { target: 1240, decimals: 0, suffix: '+', label: t('hero.metrics.events') },
            { target: 99.8, decimals: 1, suffix: '%', label: t('hero.metrics.onTime') },
            { target: 1650, decimals: 0, suffix: '+', label: t('hero.metrics.pieces') },
            { target: 4.98, decimals: 2, suffix: '★', label: t('hero.metrics.rating') },
          ].map((m) => (
            <div
              key={m.label}
              className="glass-panel rounded-2xl px-4 py-5 text-center"
            >
              <div
                className="metric-counter font-serif text-3xl sm:text-4xl font-semibold gold-text"
                data-target={m.target}
                data-decimals={m.decimals}
                data-suffix={m.suffix}
              >
                0
              </div>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-ink-muted">
                {m.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
