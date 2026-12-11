import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Radio,
  Search,
  Share2,
  Check,
  Truck,
  MapPin,
  Clock,
  Calendar,
  UserCheck,
  Sparkles,
  CheckCircle2,
  Package,
  AlertCircle,
} from 'lucide-react';
import { useTrackBooking } from '@/hooks/useBookings';
import { getSocket } from '@/lib/socket';
import { formatDate, loc } from '@/lib/format';
import { ACTIVE_LIFECYCLE_STAGES, cn } from '@/lib/utils';
import { useUIStore } from '@/store/useUIStore';
import type { Booking } from '@/types';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MagneticButton } from '@/components/ui/MagneticButton';

interface LiveTrackerViewProps {
  trackingCode: string;
}

export const LiveTrackerView: React.FC<LiveTrackerViewProps> = ({ trackingCode }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useUIStore();

  const normalizedCode = trackingCode.trim().toUpperCase();
  const [searchInput, setSearchInput] = useState(normalizedCode);
  const [socketConnected, setSocketConnected] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: booking, isLoading, isError } = useTrackBooking(normalizedCode);

  useEffect(() => {
    setSearchInput(normalizedCode);
  }, [normalizedCode]);

  // Real-time Socket.io subscription for live status updates
  useEffect(() => {
    if (!normalizedCode) return;
    const socket = getSocket();

    const onConnect = () => {
      setSocketConnected(true);
      socket.emit('join:tracking', normalizedCode);
    };

    const onDisconnect = () => {
      setSocketConnected(false);
    };

    const onBookingUpdated = (updated: Booking) => {
      if (updated.trackingCode.toUpperCase() === normalizedCode) {
        queryClient.setQueryData(['track-booking', normalizedCode], updated);
        pushToast(
          t('tracker.statusUpdatedToast', {
            status: t(`statuses.${updated.status}.label`),
          }),
          'info'
        );
      }
    };

    if (socket.connected) {
      onConnect();
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('booking:updated', onBookingUpdated);

    return () => {
      socket.emit('leave:tracking', normalizedCode);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('booking:updated', onBookingUpdated);
    };
  }, [normalizedCode, queryClient, pushToast, t]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim().toUpperCase();
    if (cleaned) navigate(`/track/${cleaned}`);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    pushToast(t('tracker.linkCopied'), 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  const currentStageIndex = booking
    ? ACTIVE_LIFECYCLE_STAGES.indexOf(booking.status)
    : -1;
  const progressPercent =
    currentStageIndex >= 0
      ? Math.round(((currentStageIndex + 1) / ACTIVE_LIFECYCLE_STAGES.length) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-28 pb-20 space-y-8">
      {/* Header + Lookup Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full glass-panel px-3.5 py-1 text-xs mb-3">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                socketConnected ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'
              )}
            />
            <span className="font-medium text-ink-muted">
              {socketConnected ? t('tracker.liveConnected') : t('tracker.reconnecting')}
            </span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-ink">
            {t('tracker.title')}
          </h1>
        </div>

        <form onSubmit={handleLookup} className="flex items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('tracker.searchPlaceholder')}
              className="luxury-input pl-10 font-mono uppercase"
            />
          </div>
          <MagneticButton type="submit" size="md">
            {t('tracker.searchButton')}
          </MagneticButton>
        </form>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <div className="h-64 rounded-3xl glass-panel animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-80 rounded-3xl glass-panel animate-pulse" />
            <div className="h-80 rounded-3xl glass-panel animate-pulse" />
          </div>
        </div>
      ) : isError || !booking ? (
        <GlassCard strong padding="lg" className="text-center py-16">
          <AlertCircle className="h-10 w-10 text-champagne-400 mx-auto mb-4" />
          <h2 className="font-serif text-3xl text-ink">{t('tracker.notFoundTitle')}</h2>
          <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto">
            {t('tracker.notFoundDesc')}
          </p>
          <div className="mt-6">
            <MagneticButton onClick={() => navigate('/track/ME-2026-1001')}>
              <Radio className="h-4 w-4" />
              {t('tracker.tryDemoCode')}
            </MagneticButton>
          </div>
        </GlassCard>
      ) : (
        <>
          {/* Hero Telemetry Status Card */}
          <GlassCard strong padding="lg" className="border-champagne-400/25 relative overflow-hidden">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-champagne-400/12 blur-[90px]" />

            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-black/10 dark:border-white/10">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm font-bold tracking-wider gold-text">
                    {booking.trackingCode}
                  </span>
                  <StatusBadge status={booking.status} pulse={booking.status !== 'COMPLETED'} />
                  {booking.whiteGloveSetup && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-champagne-400/10 border border-champagne-400/25 px-2.5 py-0.5 text-[11px] font-medium text-champagne-600 dark:text-champagne-300">
                      <Sparkles className="h-3 w-3" />
                      {t('tracker.whiteGloveActive')}
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-ink">
                  {t(`eventTypes.${booking.eventType}`, { defaultValue: booking.eventType })} ·{' '}
                  {booking.guestName}
                </h2>
              </div>

              <MagneticButton variant="glass" size="sm" onClick={handleShare}>
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
                {t('tracker.shareLink')}
              </MagneticButton>
            </div>

            {/* Animated Uber-Style 7-Stage Stepper */}
            <div className="mt-8">
              <div className="flex items-center justify-between text-xs text-ink-muted mb-3">
                <span className="font-medium text-ink">
                  {t(`statuses.${booking.status}.desc`)}
                </span>
                {currentStageIndex >= 0 && (
                  <span className="font-mono text-champagne-500 dark:text-champagne-300">
                    {t('tracker.progressLabel', {
                      current: currentStageIndex + 1,
                      total: ACTIVE_LIFECYCLE_STAGES.length,
                    })}
                  </span>
                )}
              </div>

              {/* Animated Progress Bar */}
              <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden mb-7">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="h-full rounded-full bg-gold-gradient shadow-gold"
                />
              </div>

              {/* 7 Milestones */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {ACTIVE_LIFECYCLE_STAGES.map((stage, idx) => {
                  const isDone = currentStageIndex > idx;
                  const isCurrent = currentStageIndex === idx;
                  return (
                    <motion.div
                      key={stage}
                      layout
                      className={cn(
                        'rounded-2xl p-3.5 border transition-all',
                        isCurrent
                          ? 'border-champagne-400 bg-champagne-400/12 shadow-gold'
                          : isDone
                            ? 'border-emerald-500/30 bg-emerald-500/5'
                            : 'glass-panel opacity-55'
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={cn(
                            'h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold',
                            isCurrent
                              ? 'bg-gold-gradient text-obsidian'
                              : isDone
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-black/10 dark:bg-white/10 text-ink-subtle'
                          )}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : isCurrent ? (
                            <Truck className="h-3.5 w-3.5" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                        {isCurrent && (
                          <span className="h-2 w-2 rounded-full bg-champagne-400 animate-ping" />
                        )}
                      </div>
                      <p className="text-xs font-semibold text-ink leading-tight">
                        {t(`statuses.${stage}.label`)}
                      </p>
                      <p className="mt-1 text-[10px] text-ink-muted leading-snug">
                        {t(`statuses.${stage}.short`)}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Logistics Metadata Strip */}
            <div className="mt-8 pt-6 border-t border-black/10 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs text-ink-subtle mb-1">
                  <UserCheck className="h-3.5 w-3.5 text-champagne-400" />
                  {t('tracker.crewLead')}
                </div>
                <p className="text-sm font-semibold text-ink">
                  {booking.assignedCrew || 'Maison Éclat Dispatch'}
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs text-ink-subtle mb-1">
                  <Clock className="h-3.5 w-3.5 text-champagne-400" />
                  {t('tracker.deliveryWindow')}
                </div>
                <p className="text-sm font-semibold text-ink">{booking.deliveryWindow}</p>
              </div>

              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs text-ink-subtle mb-1">
                  <Calendar className="h-3.5 w-3.5 text-champagne-400" />
                  {t('tracker.eventDates')}
                </div>
                <p className="text-sm font-semibold text-ink">
                  {formatDate(booking.startDate, lang)} – {formatDate(booking.endDate, lang)}
                </p>
              </div>

              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs text-ink-subtle mb-1">
                  <MapPin className="h-3.5 w-3.5 text-champagne-400" />
                  {t('tracker.venue')}
                </div>
                <p className="text-sm font-semibold text-ink truncate" title={booking.venueAddress}>
                  {booking.venueAddress}
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Bottom Grid: Timestamped Live Log + Itemized Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Live Timestamped Status Log */}
            <GlassCard strong padding="lg" className="lg:col-span-7">
              <h3 className="font-serif text-2xl font-semibold text-ink mb-5">
                {t('tracker.timelineTitle')}
              </h3>

              <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-champagne-400/25">
                <AnimatePresence initial={false}>
                  {booking.trackingEvents.map((ev, idx) => (
                    <motion.div
                      key={ev.id}
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      className="relative"
                    >
                      <span
                        className={cn(
                          'absolute -left-[22px] top-1.5 h-3 w-3 rounded-full ring-4 ring-alabaster dark:ring-obsidian',
                          idx === 0 ? 'bg-champagne-400' : 'bg-emerald-400/70'
                        )}
                      />
                      <div className="glass-panel rounded-2xl p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <StatusBadge status={ev.status} />
                          <span className="text-[11px] font-mono text-ink-subtle">
                            {formatDate(ev.createdAt, lang, true)}
                          </span>
                        </div>
                        <p className="text-sm text-ink leading-relaxed">
                          {loc(ev, 'note', lang)}
                        </p>
                        <p className="mt-1.5 text-[11px] text-ink-subtle">— {ev.createdBy}</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </GlassCard>

            {/* Itemized Manifest */}
            <GlassCard strong padding="lg" className="lg:col-span-5">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-serif text-2xl font-semibold text-ink">
                  {t('tracker.checklistTitle')}
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                  <Package className="h-4 w-4 text-champagne-400" />
                  {booking.items.reduce((sum, i) => sum + i.quantity, 0)} {t('common.items')}
                </span>
              </div>

              <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {booking.items.map((line) => (
                  <div
                    key={line.id}
                    className="glass-panel rounded-xl p-3 flex items-center gap-3"
                  >
                    <img
                      src={line.inventoryItem.imageUrl}
                      alt={loc(line.inventoryItem, 'name', lang)}
                      className="h-12 w-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink truncate">
                        {loc(line.inventoryItem, 'name', lang)}
                      </p>
                      <p className="text-[11px] text-ink-subtle font-mono">
                        {line.inventoryItem.sku}
                        {line.package ? ` · ${loc(line.package, 'name', lang)}` : ''}
                      </p>
                    </div>
                    <span className="rounded-lg bg-champagne-400/15 border border-champagne-400/30 px-2.5 py-1 text-xs font-bold text-champagne-600 dark:text-champagne-300">
                      ×{line.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </>
      )}
    </div>
  );
};
