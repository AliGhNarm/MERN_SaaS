import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Sparkles, Users, Layers } from 'lucide-react';
import { usePackages } from '@/hooks/useCatalog';
import { useBookingStore } from '@/store/useBookingStore';
import { useUIStore } from '@/store/useUIStore';
import { formatCurrency, loc } from '@/lib/format';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

const GUEST_TIERS = [50, 100, 150, 200];

export const PackagesBento: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const sectionRef = useRef<HTMLElement>(null);
  const { startDate, endDate, selectedPackages, togglePackage } = useBookingStore();
  const { pushToast, openCart } = useUIStore();
  const { data: packages = [], isLoading } = usePackages({ startDate, endDate });
  const [guestTier, setGuestTier] = useState<number>(100);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading || packages.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.from('.bento-card', {
        y: 44,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [isLoading, packages.length]);

  return (
    <section id="packages" ref={sectionRef} className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Heading + Dynamic Guest Scale Pills */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-champagne-500 dark:text-champagne-300">
              <Sparkles className="h-3.5 w-3.5" />
              {t('packages.eyebrow')}
            </span>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-medium text-ink">
              {t('packages.title')}
            </h2>
            <p className="mt-3 text-base text-ink-muted leading-relaxed">
              {t('packages.subtitle')}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-1.5 inline-flex items-center gap-1 self-start lg:self-auto">
            <span className="px-3 text-xs uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-champagne-400" />
              {t('packages.guestsLabel')}
            </span>
            {GUEST_TIERS.map((tier) => (
              <button
                key={tier}
                onClick={() => setGuestTier(tier)}
                className={cn(
                  'px-3.5 py-2 rounded-xl text-xs font-semibold transition-all',
                  guestTier === tier
                    ? 'bg-gold-gradient text-obsidian shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                )}
              >
                {tier === 200 ? '200+' : tier}
              </button>
            ))}
          </div>
        </div>

        {/* Bento Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={cn(
                  'h-[430px] rounded-3xl glass-panel animate-pulse',
                  i === 0 || i === 3 ? 'md:col-span-7' : 'md:col-span-5'
                )}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {packages.map((pkg, idx) => {
              const isSelected = selectedPackages.some((s) => s.packageId === pkg.id);
              const isHovered = hoveredId === pkg.id;
              const scale = Math.max(0.5, guestTier / Math.max(1, pkg.recommendedGuests));
              const scaledPrice = Math.round(pkg.basePrice * scale);
              const scaledUnitCount = pkg.items.reduce(
                (sum, pi) => sum + Math.max(1, Math.round(pi.quantity * scale)),
                0
              );

              // Asymmetric editorial Bento spans
              const spanClass =
                idx === 0 || idx === 3 ? 'md:col-span-7' : 'md:col-span-5';

              return (
                <article
                  key={pkg.id}
                  onMouseEnter={() => setHoveredId(pkg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={cn(
                    'bento-card group relative min-h-[440px] rounded-3xl overflow-hidden glass-panel border transition-all duration-500 flex flex-col justify-end',
                    isSelected
                      ? 'border-champagne-400 shadow-gold'
                      : 'border-white/10 hover:border-champagne-400/50',
                    spanClass
                  )}
                >
                  {/* Primary & Crossfade Hover Ambient Photography */}
                  <img
                    src={pkg.imageUrl}
                    alt={loc(pkg, 'name', lang)}
                    className={cn(
                      'absolute inset-0 h-full w-full object-cover transition-all duration-700',
                      isHovered ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
                    )}
                  />
                  {pkg.hoverImageUrl && (
                    <img
                      src={pkg.hoverImageUrl}
                      alt={loc(pkg, 'name', lang)}
                      className={cn(
                        'absolute inset-0 h-full w-full object-cover transition-all duration-700',
                        isHovered ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
                      )}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/55 to-obsidian/15" />

                  {/* Top Badges */}
                  <div className="absolute top-5 inset-x-5 flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md border',
                        pkg.isAvailableForDates !== false
                          ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                          : 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          pkg.isAvailableForDates !== false ? 'bg-emerald-400' : 'bg-amber-400'
                        )}
                      />
                      {pkg.isAvailableForDates !== false
                        ? t('packages.available')
                        : t('packages.limited')}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-obsidian/70 backdrop-blur-md border border-white/15 px-3 py-1 text-xs text-champagne-200">
                      <Layers className="h-3.5 w-3.5 text-champagne-400" />
                      {t('packages.itemsIncluded', { count: scaledUnitCount })}
                    </span>
                  </div>

                  {/* Content Overlay */}
                  <div className="relative z-10 p-6 sm:p-8 text-white">
                    <h3 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
                      {loc(pkg, 'name', lang)}
                    </h3>
                    <p className="mt-2 text-sm text-white/80 line-clamp-2 max-w-xl">
                      {loc(pkg, 'tagline', lang)}
                    </p>

                    {/* Included pieces pills revealed cleanly on hover / focus */}
                    <div
                      className={cn(
                        'mt-4 flex flex-wrap gap-1.5 transition-all duration-300',
                        isHovered ? 'opacity-100 translate-y-0' : 'opacity-80 translate-y-0.5'
                      )}
                    >
                      {pkg.items.slice(0, 4).map((pi) => (
                        <span
                          key={pi.id}
                          className="rounded-lg bg-white/10 backdrop-blur-md border border-white/10 px-2.5 py-1 text-[11px] text-white/90"
                        >
                          {Math.max(1, Math.round(pi.quantity * scale))}×{' '}
                          {loc(pi.inventoryItem, 'name', lang)}
                        </span>
                      ))}
                      {pkg.items.length > 4 && (
                        <span className="rounded-lg bg-champagne-400/20 border border-champagne-400/30 px-2.5 py-1 text-[11px] text-champagne-200">
                          +{pkg.items.length - 4}
                        </span>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-white/60">
                          {t('packages.startingFrom', { guests: guestTier })}
                        </span>
                        <span className="font-serif text-3xl font-semibold text-champagne-300">
                          {formatCurrency(scaledPrice, lang)}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          togglePackage(pkg, guestTier);
                          if (!isSelected) {
                            pushToast(`${loc(pkg, 'name', lang)} — ${t('packages.addedToBooking')}`);
                            openCart();
                          }
                        }}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all',
                          isSelected
                            ? 'bg-emerald-400 text-obsidian'
                            : 'bg-gold-gradient text-obsidian hover:brightness-110 shadow-gold'
                        )}
                      >
                        {isSelected && <Check className="h-4 w-4" />}
                        {isSelected ? t('packages.addedToBooking') : t('packages.selectPackage')}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
