import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sparkles, MapPin, Phone, Mail, Clock } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="relative mt-24 border-t border-black/10 dark:border-white/10 no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gold-gradient flex items-center justify-center text-obsidian">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <span className="font-serif text-2xl font-semibold text-ink">{t('brand.name')}</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
              {t('footer.description')}
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.22em] text-champagne-500 dark:text-champagne-300">
              {t('brand.subline')}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink mb-4">
              {t('footer.explore')}
            </h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <a href="/#packages" className="hover:text-champagne-400 transition-colors">
                  {t('nav.packages')}
                </a>
              </li>
              <li>
                <a href="/#catalog" className="hover:text-champagne-400 transition-colors">
                  {t('nav.catalog')}
                </a>
              </li>
              <li>
                <Link to="/book" className="hover:text-champagne-400 transition-colors">
                  {t('nav.bookNow')}
                </Link>
              </li>
              <li>
                <Link to="/track/ME-2026-1001" className="hover:text-champagne-400 transition-colors">
                  {t('nav.tracking')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-champagne-400 transition-colors">
                  {t('nav.dashboard')} / {t('nav.admin')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink mb-4">
              {t('footer.concierge')}
            </h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-champagne-400 shrink-0" />
                <span>4020 Rue Saint-Ambroise, Montréal</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-champagne-400 shrink-0" />
                <span>+1 (514) 555-0100</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-champagne-400 shrink-0" />
                <span>concierge@maisoneclat.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-champagne-400 shrink-0" />
                <span>{t('footer.hours')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-subtle">
          <span>
            © {new Date().getFullYear()} {t('brand.name')}. {t('footer.rights')}
          </span>
          <span>PostgreSQL · Express · React · Node.js · Socket.io</span>
        </div>
      </div>
    </footer>
  );
};
