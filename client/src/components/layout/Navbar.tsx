import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Sun,
  Moon,
  Sparkles,
  Menu,
  X,
  User as UserIcon,
  Shield,
  LogOut,
  Radio,
} from 'lucide-react';
import { useThemeStore } from '@/store/useThemeStore';
import { useBookingStore } from '@/store/useBookingStore';
import { useUIStore } from '@/store/useUIStore';
import { useAuthStore } from '@/store/useAuthStore';
import { apiRequest } from '@/lib/api';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { cn } from '@/lib/utils';

export const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useThemeStore();
  const { selectedPackages, cartItems } = useBookingStore();
  const { toggleCart } = useUIStore();
  const { user, clearSession } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentLang = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const cartCount = selectedPackages.length + cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const handleLangChange = (lang: 'en' | 'fr') => {
    i18n.changeLanguage(lang);
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    clearSession();
    navigate('/');
  };

  const isStaffOrAdmin = user && (user.role === 'ADMIN' || user.role === 'STAFF');

  const navLinks = [
    { label: t('nav.packages'), to: '/#packages' },
    { label: t('nav.catalog'), to: '/#catalog' },
    { label: t('nav.tracking'), to: '/track/ME-2026-1001', icon: <Radio className="h-3.5 w-3.5 text-champagne-400" /> },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none no-print">
      <nav className="pointer-events-auto mx-auto max-w-7xl glass-strong rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4 shadow-xl">
        {/* Brand Wordmark */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="h-9 w-9 rounded-xl bg-gold-gradient flex items-center justify-center text-obsidian shadow-gold group-hover:scale-105 transition-transform">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div className="leading-none">
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-wide text-ink block">
              {t('brand.name')}
            </span>
            <span className="hidden sm:block text-[9px] uppercase tracking-[0.26em] text-champagne-500 dark:text-champagne-300 mt-0.5">
              Haute Réception
            </span>
          </div>
        </Link>

        {/* Center Navigation Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => {
            const active =
              item.to.startsWith('/track') && location.pathname.startsWith('/track');
            return item.to.startsWith('/#') ? (
              <a
                key={item.to}
                href={item.to}
                onClick={(e) => {
                  if (location.pathname !== '/') {
                    e.preventDefault();
                    navigate('/');
                    setTimeout(() => {
                      const el = document.querySelector(item.to.slice(1));
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }, 120);
                  }
                }}
                className="px-3.5 py-2 rounded-xl text-sm text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'px-3.5 py-2 rounded-xl text-sm flex items-center gap-1.5 transition-colors',
                  active
                    ? 'text-champagne-500 dark:text-champagne-300 bg-champagne-400/10'
                    : 'text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5'
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}

          {user && (
            <Link
              to="/dashboard"
              className={cn(
                'px-3.5 py-2 rounded-xl text-sm flex items-center gap-1.5 transition-colors',
                location.pathname === '/dashboard'
                  ? 'text-champagne-500 dark:text-champagne-300 bg-champagne-400/10'
                  : 'text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5'
              )}
            >
              <UserIcon className="h-3.5 w-3.5" />
              {t('nav.dashboard')}
            </Link>
          )}

          {isStaffOrAdmin && (
            <Link
              to="/admin"
              className={cn(
                'px-3.5 py-2 rounded-xl text-sm flex items-center gap-1.5 transition-colors',
                location.pathname.startsWith('/admin')
                  ? 'text-champagne-500 dark:text-champagne-300 bg-champagne-400/10 font-medium'
                  : 'text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5'
              )}
            >
              <Shield className="h-3.5 w-3.5 text-champagne-400" />
              {t('nav.admin')}
            </Link>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Animated EN | FR Pill Switcher */}
          <div className="relative flex items-center rounded-xl p-1 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
            {(['en', 'fr'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => handleLangChange(lang)}
                className={cn(
                  'relative z-10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors',
                  currentLang === lang ? 'text-obsidian' : 'text-ink-muted hover:text-ink'
                )}
              >
                {currentLang === lang && (
                  <motion.span
                    layoutId="lang-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-lg bg-gold-gradient shadow-sm"
                  />
                )}
                {lang}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}
            className="h-9 w-9 rounded-xl glass-panel flex items-center justify-center text-ink-muted hover:text-champagne-400 transition-colors"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={theme}
                initial={{ rotate: -60, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 60, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </motion.div>
            </AnimatePresence>
          </button>

          {/* Rental Cart Trigger */}
          <button
            onClick={toggleCart}
            aria-label={t('nav.cart')}
            className="relative h-9 px-3 rounded-xl glass-panel flex items-center gap-1.5 text-ink hover:border-champagne-400/50 transition-colors"
          >
            <ShoppingBag className="h-4 w-4 text-champagne-400" />
            {cartCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold-gradient px-1.5 text-[10px] font-bold text-obsidian">
                {cartCount}
              </span>
            )}
          </button>

          {/* Auth / Account */}
          <div className="hidden sm:flex items-center gap-2">
            {user ? (
              <button
                onClick={handleLogout}
                title={t('nav.signOut')}
                className="h-9 w-9 rounded-xl glass-panel flex items-center justify-center text-ink-muted hover:text-rose-400 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            ) : (
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-ink-muted hover:text-ink transition-colors"
              >
                {t('nav.signIn')}
              </Link>
            )}

            <MagneticButton size="sm" onClick={() => navigate('/book')}>
              {t('nav.bookNow')}
            </MagneticButton>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden h-9 w-9 rounded-xl glass-panel flex items-center justify-center text-ink"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-auto lg:hidden mx-auto max-w-7xl mt-2 glass-strong rounded-2xl p-4 flex flex-col gap-2 shadow-2xl"
          >
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-xl text-sm text-ink hover:bg-white/10 flex items-center gap-2"
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
            {user && (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-xl text-sm text-ink hover:bg-white/10"
              >
                {t('nav.dashboard')}
              </Link>
            )}
            {isStaffOrAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-xl text-sm text-champagne-400 hover:bg-white/10"
              >
                {t('nav.admin')}
              </Link>
            )}
            <div className="pt-2 border-t border-white/10 flex items-center gap-2">
              {user ? (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm text-rose-400 border border-rose-400/30"
                >
                  {t('nav.signOut')}
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm glass-panel text-ink"
                >
                  {t('nav.signIn')}
                </Link>
              )}
              <button
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/book');
                }}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gold-gradient text-obsidian"
              >
                {t('nav.bookNow')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
