import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Radio, Truck, CheckCircle2, Sparkles, ArrowRight, Search } from 'lucide-react';
import { ACTIVE_LIFECYCLE_STAGES } from '@/lib/utils';
import { MagneticButton } from '@/components/ui/MagneticButton';

export const TrackerPreview: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [code, setCode] = useState('ME-2026-1001');
  const [activePreviewStep, setActivePreviewStep] = useState(2); // DISPATCHED

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (cleaned) navigate(`/track/${cleaned}`);
  };

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="glass-strong rounded-[2rem] p-7 sm:p-12 border border-champagne-400/25 relative overflow-hidden">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-champagne-400/15 blur-[100px]" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-champagne-400/10 border border-champagne-400/30 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne-600 dark:text-champagne-300">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                {t('trackerPreview.eyebrow')}
              </span>

              <h2 className="font-serif text-4xl sm:text-5xl font-medium text-ink leading-tight">
                {t('trackerPreview.title')}
              </h2>

              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                {t('trackerPreview.subtitle')}
              </p>

              <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle" />
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={t('trackerPreview.lookupPlaceholder')}
                    className="luxury-input pl-10 font-mono uppercase"
                  />
                </div>
                <MagneticButton type="submit">
                  {t('trackerPreview.lookupButton')}
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              </form>

              <button
                onClick={() => navigate('/track/ME-2026-1001')}
                className="inline-flex items-center gap-2 text-xs font-semibold text-champagne-600 dark:text-champagne-300 hover:underline"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t('trackerPreview.tryDemo')}
              </button>
            </div>

            {/* Interactive Live Telemetry Mock Card */}
            <div className="lg:col-span-7">
              <div className="glass-panel rounded-3xl p-6 sm:p-7 border-champagne-400/20">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-black/10 dark:border-white/10">
                  <div>
                    <span className="font-mono text-xs text-champagne-500 dark:text-champagne-300">
                      ME-2026-1001
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-ink">
                      The Grand Wedding Reception
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[11px] font-semibold text-emerald-500 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    {t('trackerPreview.liveSyncBadge')}
                  </span>
                </div>

                {/* Clickable interactive 7-stage preview stepper */}
                <div className="mt-6 space-y-2.5">
                  {ACTIVE_LIFECYCLE_STAGES.map((stage, idx) => {
                    const isDone = idx < activePreviewStep;
                    const isCurrent = idx === activePreviewStep;
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => setActivePreviewStep(idx)}
                        className="w-full text-left flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 transition-all hover:bg-black/5 dark:hover:bg-white/5"
                      >
                        <div
                          className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            isCurrent
                              ? 'bg-gold-gradient text-obsidian shadow-gold scale-110'
                              : isDone
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                : 'bg-black/5 dark:bg-white/5 text-ink-subtle border border-white/10'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : isCurrent ? (
                            <Truck className="h-3.5 w-3.5" />
                          ) : (
                            <span className="text-[11px] font-semibold">{idx + 1}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-sm font-medium ${
                                isCurrent ? 'text-champagne-500 dark:text-champagne-300' : 'text-ink'
                              }`}
                            >
                              {t(`statuses.${stage}.label`)}
                            </span>
                            <span className="text-[11px] text-ink-subtle">
                              {t(`statuses.${stage}.short`)}
                            </span>
                          </div>
                          {isCurrent && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="text-xs text-ink-muted mt-0.5"
                            >
                              {t(`statuses.${stage}.desc`)}
                            </motion.p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
