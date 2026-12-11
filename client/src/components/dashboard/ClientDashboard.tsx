import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Calendar,
  FileText,
  MapPin,
  Plus,
  Radio,
  Settings,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import { useMyBookings } from '@/hooks/useBookings';
import { apiRequest } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Booking, DeliveryZone, Lang, SavedAddress, User, VenueType } from '@/types';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { InvoiceModal } from './InvoiceModal';
import { cn } from '@/lib/utils';

export const ClientDashboard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const { pushToast } = useUIStore();
  const { data: bookings = [], isLoading } = useMyBookings(Boolean(user));

  const [activeTab, setActiveTab] = useState<'bookings' | 'venues' | 'preferences'>('bookings');
  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);

  // Profile Preferences state
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [preferredLang, setPreferredLang] = useState<Lang>(user?.preferredLang || 'en');
  const [savingProfile, setSavingProfile] = useState(false);

  // New Venue Address form
  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newVenueType, setNewVenueType] = useState<VenueType>('INDOOR');
  const [newZone, setNewZone] = useState<DeliveryZone>('METRO_CORE');

  const saveProfilePatch = async (patch: Record<string, unknown>) => {
    setSavingProfile(true);
    try {
      const res = await apiRequest<{ user: User }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setUser(res.user);
      if (patch.preferredLang === 'en' || patch.preferredLang === 'fr') {
        i18n.changeLanguage(patch.preferredLang);
      }
      pushToast(t('dashboard.savedSuccess'), 'success');
    } catch {
      pushToast(t('common.error'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newAddress.trim()) return;
    const next: SavedAddress[] = [
      ...(user?.savedAddresses || []),
      {
        id: `addr-${Date.now()}`,
        label: newLabel.trim(),
        address: newAddress.trim(),
        venueType: newVenueType,
        deliveryZone: newZone,
      },
    ];
    await saveProfilePatch({ savedAddresses: next });
    setNewLabel('');
    setNewAddress('');
  };

  const handleDeleteVenue = async (id: string) => {
    const next = (user?.savedAddresses || []).filter((a) => a.id !== id);
    await saveProfilePatch({ savedAddresses: next });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-28 pb-20 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-champagne-500 dark:text-champagne-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t('dashboard.eyebrow')}
          </span>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-ink">
            {t('dashboard.welcome', { name: user?.fullName || '' })}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-ink-muted">{t('dashboard.subtitle')}</p>
        </div>

        <MagneticButton onClick={() => navigate('/book')}>
          <Plus className="h-4 w-4" />
          {t('dashboard.newBooking')}
        </MagneticButton>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-2xl glass-panel p-1.5 gap-1">
        {(
          [
            { id: 'bookings', label: t('dashboard.tabs.bookings'), icon: <Calendar className="h-4 w-4" /> },
            { id: 'venues', label: t('dashboard.tabs.venues'), icon: <MapPin className="h-4 w-4" /> },
            { id: 'preferences', label: t('dashboard.tabs.preferences'), icon: <Settings className="h-4 w-4" /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all',
              activeTab === tab.id
                ? 'bg-gold-gradient text-obsidian shadow-sm'
                : 'text-ink-muted hover:text-ink'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              {[0, 1].map((i) => (
                <div key={i} className="h-40 rounded-3xl glass-panel animate-pulse" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <GlassCard strong padding="lg" className="text-center py-14">
              <p className="font-serif text-2xl text-ink">{t('dashboard.noBookings')}</p>
              <div className="mt-5">
                <MagneticButton onClick={() => navigate('/book')}>
                  {t('dashboard.newBooking')}
                </MagneticButton>
              </div>
            </GlassCard>
          ) : (
            bookings.map((b) => (
              <GlassCard key={b.id} strong hover padding="lg">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-sm font-bold gold-text">{b.trackingCode}</span>
                      <StatusBadge status={b.status} pulse={!['COMPLETED', 'CANCELLED'].includes(b.status)} />
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ink">
                      {t(`eventTypes.${b.eventType}`, { defaultValue: b.eventType })} ·{' '}
                      {b.guestCount} {t('common.guests')}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-champagne-400" />
                        {formatDate(b.startDate, lang)} – {formatDate(b.endDate, lang)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-champagne-400" />
                        {b.venueAddress}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="mr-2 text-left lg:text-right">
                      <span className="block text-[11px] uppercase tracking-wider text-ink-subtle">
                        {t('booking.summary.total')}
                      </span>
                      <span className="font-serif text-2xl font-semibold text-ink">
                        {formatCurrency(b.totalAmount, lang)}
                      </span>
                    </div>

                    <MagneticButton
                      variant="glass"
                      size="sm"
                      onClick={() => setInvoiceBooking(b)}
                    >
                      <FileText className="h-4 w-4 text-champagne-400" />
                      {t('dashboard.viewInvoice')}
                    </MagneticButton>

                    <MagneticButton
                      size="sm"
                      onClick={() => navigate(`/track/${b.trackingCode}`)}
                    >
                      <Radio className="h-4 w-4" />
                      {t('dashboard.openTracker')}
                    </MagneticButton>
                  </div>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}

      {activeTab === 'venues' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {(user?.savedAddresses || []).map((addr) => (
              <GlassCard key={addr.id} strong className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="font-serif text-xl font-semibold text-ink">{addr.label}</h4>
                  <p className="text-sm text-ink-muted mt-0.5">{addr.address}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-champagne-600 dark:text-champagne-300">
                    <span className="rounded-lg bg-champagne-400/10 px-2.5 py-0.5">
                      {t(`venueTypes.${addr.venueType}`)}
                    </span>
                    <span className="rounded-lg bg-champagne-400/10 px-2.5 py-0.5">
                      {t(`deliveryZones.${addr.deliveryZone}`)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteVenue(addr.id)}
                  className="p-2 text-ink-subtle hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </GlassCard>
            ))}
          </div>

          <GlassCard strong padding="lg" className="lg:col-span-5">
            <h3 className="font-serif text-2xl font-semibold text-ink mb-4">
              {t('dashboard.addVenue')}
            </h3>
            <form onSubmit={handleAddVenue} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                  {t('dashboard.venueLabel')}
                </label>
                <input
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  required
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1">
                  {t('dashboard.venueAddress')}
                </label>
                <input
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  required
                  className="luxury-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newVenueType}
                  onChange={(e) => setNewVenueType(e.target.value as VenueType)}
                  className="luxury-input"
                >
                  <option value="INDOOR" className="bg-charcoal text-white">
                    {t('venueTypes.INDOOR')}
                  </option>
                  <option value="OUTDOOR_GRASS" className="bg-charcoal text-white">
                    {t('venueTypes.OUTDOOR_GRASS')}
                  </option>
                  <option value="OUTDOOR_PAVED" className="bg-charcoal text-white">
                    {t('venueTypes.OUTDOOR_PAVED')}
                  </option>
                </select>
                <select
                  value={newZone}
                  onChange={(e) => setNewZone(e.target.value as DeliveryZone)}
                  className="luxury-input"
                >
                  <option value="METRO_CORE" className="bg-charcoal text-white">
                    {t('deliveryZones.METRO_CORE')}
                  </option>
                  <option value="GREATER_METRO" className="bg-charcoal text-white">
                    {t('deliveryZones.GREATER_METRO')}
                  </option>
                  <option value="ESTATE_REGIONAL" className="bg-charcoal text-white">
                    {t('deliveryZones.ESTATE_REGIONAL')}
                  </option>
                </select>
              </div>
              <MagneticButton type="submit" disabled={savingProfile} className="w-full">
                <Plus className="h-4 w-4" />
                {t('dashboard.addVenue')}
              </MagneticButton>
            </form>
          </GlassCard>
        </div>
      )}

      {activeTab === 'preferences' && (
        <GlassCard strong padding="lg" className="max-w-xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveProfilePatch({ fullName, phone, preferredLang });
            }}
            className="space-y-5"
          >
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1.5">
                {t('auth.fullName')}
              </label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1.5">
                {t('auth.phone')}
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="luxury-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-ink-muted mb-2">
                {t('dashboard.preferredLanguage')}
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['en', 'fr'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setPreferredLang(l)}
                    className={cn(
                      'rounded-xl py-3 text-sm font-semibold border transition-all',
                      preferredLang === l
                        ? 'border-champagne-400 bg-champagne-400/15 text-ink'
                        : 'glass-panel text-ink-muted'
                    )}
                  >
                    {l === 'en' ? 'English (EN)' : 'Français (FR)'}
                  </button>
                ))}
              </div>
            </div>
            <MagneticButton type="submit" disabled={savingProfile}>
              {t('dashboard.saveChanges')}
            </MagneticButton>
          </form>
        </GlassCard>
      )}

      <InvoiceModal booking={invoiceBooking} onClose={() => setInvoiceBooking(null)} />
    </div>
  );
};
