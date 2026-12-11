import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Quote, Sparkles } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { cn } from '@/lib/utils';

export const TestimonialsFaq: React.FC = () => {
  const { t } = useTranslation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const testimonials = t('testimonials.items', { returnObjects: true }) as Array<{
    quote: string;
    author: string;
    role: string;
  }>;

  const faqs = t('faq.items', { returnObjects: true }) as Array<{
    q: string;
    a: string;
  }>;

  return (
    <section className="py-16 sm:py-24 space-y-24">
      {/* Testimonials */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-champagne-500 dark:text-champagne-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t('testimonials.eyebrow')}
          </span>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-medium text-ink">
            {t('testimonials.title')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.isArray(testimonials) &&
            testimonials.map((item, idx) => (
              <GlassCard key={idx} hover padding="lg" className="flex flex-col justify-between">
                <div>
                  <Quote className="h-7 w-7 text-champagne-400/60 mb-4" />
                  <p className="text-sm sm:text-base leading-relaxed text-ink italic font-serif text-lg">
                    “{item.quote}”
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-black/10 dark:border-white/10">
                  <p className="text-sm font-semibold text-ink">{item.author}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{item.role}</p>
                </div>
              </GlassCard>
            ))}
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-champagne-500 dark:text-champagne-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t('faq.eyebrow')}
          </span>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-medium text-ink">
            {t('faq.title')}
          </h2>
        </div>

        <div className="space-y-3">
          {Array.isArray(faqs) &&
            faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="glass-panel rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-serif text-xl font-medium text-ink">{faq.q}</span>
                    <ChevronDown
                      className={cn(
                        'h-5 w-5 text-champagne-400 shrink-0 transition-transform duration-300',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 text-sm leading-relaxed text-ink-muted border-t border-black/5 dark:border-white/5 pt-4">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
        </div>
      </div>
    </section>
  );
};
