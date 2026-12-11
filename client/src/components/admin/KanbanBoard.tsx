import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Kanban,
  Table2,
  Search,
  ExternalLink,
  Truck,
  Calendar,
  Users,
  GripVertical,
  Edit3,
} from 'lucide-react';
import { useAdminBookings, useUpdateBookingStatus } from '@/hooks/useAdmin';
import { useUIStore } from '@/store/useUIStore';
import { ACTIVE_LIFECYCLE_STAGES, STATUS_COLORS, cn } from '@/lib/utils';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Booking, BookingStatus } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { MagneticButton } from '@/components/ui/MagneticButton';

export const KanbanBoard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { pushToast } = useUIStore();

  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [search, setSearch] = useState('');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<BookingStatus | null>(null);

  // Edit/Transition modal state
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [targetStatus, setTargetStatus] = useState<BookingStatus>('CONFIRMED');
  const [crewInput, setCrewInput] = useState('');
  const [noteEn, setNoteEn] = useState('');
  const [noteFr, setNoteFr] = useState('');

  const { data: bookings = [], isLoading } = useAdminBookings(search.trim() || undefined);
  const updateStatus = useUpdateBookingStatus();

  const handleQuickTransition = async (booking: Booking, nextStatus: BookingStatus) => {
    if (booking.status === nextStatus) return;
    try {
      await updateStatus.mutateAsync({
        bookingId: booking.id,
        status: nextStatus,
      });
      pushToast(
        `${booking.trackingCode} → ${t(`statuses.${nextStatus}.label`)}`,
        'success'
      );
    } catch {
      pushToast(t('common.error'), 'error');
    }
  };

  const openEditModal = (booking: Booking) => {
    setEditingBooking(booking);
    setTargetStatus(booking.status);
    setCrewInput(booking.assignedCrew || '');
    setNoteEn('');
    setNoteFr('');
  };

  const handleModalSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    try {
      await updateStatus.mutateAsync({
        bookingId: editingBooking.id,
        status: targetStatus,
        assignedCrew: crewInput.trim() || null,
        noteEn: noteEn.trim() || undefined,
        noteFr: noteFr.trim() || undefined,
      });
      pushToast(`${editingBooking.trackingCode} → ${t(`statuses.${targetStatus}.label`)}`, 'success');
      setEditingBooking(null);
    } catch {
      pushToast(t('common.error'), 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.kanban.searchPlaceholder')}
            className="luxury-input pl-10"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-xl glass-panel p-1 gap-1">
            <button
              onClick={() => setViewMode('board')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                viewMode === 'board'
                  ? 'bg-gold-gradient text-obsidian'
                  : 'text-ink-muted hover:text-ink'
              )}
            >
              <Kanban className="h-3.5 w-3.5" />
              {t('admin.kanban.boardView')}
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                viewMode === 'table'
                  ? 'bg-gold-gradient text-obsidian'
                  : 'text-ink-muted hover:text-ink'
              )}
            >
              <Table2 className="h-3.5 w-3.5" />
              {t('admin.kanban.tableView')}
            </button>
          </div>
        </div>
      </div>

      <p className="text-xs text-ink-muted">{t('admin.kanban.dragHint')}</p>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-96 rounded-2xl glass-panel animate-pulse" />
          ))}
        </div>
      ) : viewMode === 'board' ? (
        /* 7-Stage Horizontal Drag-and-Drop Kanban */
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1">
          {ACTIVE_LIFECYCLE_STAGES.map((stage) => {
            const stageBookings = bookings.filter((b) => b.status === stage);
            const colors = STATUS_COLORS[stage];
            const isOver = dragOverStage === stage;

            return (
              <div
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage);
                }}
                onDragLeave={() => {
                  if (dragOverStage === stage) setDragOverStage(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStage(null);
                  const droppedId = e.dataTransfer.getData('text/plain') || draggingId;
                  setDraggingId(null);
                  const found = bookings.find((b) => b.id === droppedId);
                  if (found) handleQuickTransition(found, stage);
                }}
                className={cn(
                  'w-[295px] shrink-0 rounded-2xl glass-panel p-3.5 flex flex-col gap-3 min-h-[540px] transition-all border',
                  isOver
                    ? 'border-champagne-400 bg-champagne-400/10 shadow-gold'
                    : 'border-black/10 dark:border-white/10'
                )}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2.5 border-b border-black/10 dark:border-white/10">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={cn('h-2.5 w-2.5 rounded-full shrink-0', colors.dot)} />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-ink truncate">
                      {t(`statuses.${stage}.label`)}
                    </h4>
                  </div>
                  <span className="rounded-full bg-black/10 dark:bg-white/10 px-2 py-0.5 text-[11px] font-bold text-ink">
                    {stageBookings.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3 flex-1">
                  {stageBookings.map((b) => (
                    <motion.div
                      key={b.id}
                      layout
                      layoutId={`kanban-card-${b.id}`}
                      draggable
                      onDragStart={(e) => {
                        setDraggingId(b.id);
                        (e as unknown as React.DragEvent).dataTransfer?.setData('text/plain', b.id);
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverStage(null);
                      }}
                      className={cn(
                        'cursor-grab active:cursor-grabbing rounded-xl glass-strong p-3.5 border border-black/10 dark:border-white/10 hover:border-champagne-400/50 transition-all space-y-2.5 shadow-sm',
                        draggingId === b.id && 'opacity-45 scale-95'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold gold-text">
                          <GripVertical className="h-3.5 w-3.5 text-ink-subtle" />
                          {b.trackingCode}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditModal(b)}
                            title={t('admin.kanban.updateModalTitle')}
                            className="p-1 rounded-lg hover:bg-white/10 text-ink-muted hover:text-champagne-400"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <Link
                            to={`/track/${b.trackingCode}`}
                            target="_blank"
                            title={t('admin.kanban.openTracker')}
                            className="p-1 rounded-lg hover:bg-white/10 text-ink-muted hover:text-champagne-400"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-ink truncate">{b.guestName}</p>
                        <p className="text-[11px] text-ink-muted truncate">
                          {t(`eventTypes.${b.eventType}`, { defaultValue: b.eventType })}
                        </p>
                      </div>

                      <div className="space-y-1 text-[11px] text-ink-muted">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3 w-3 text-champagne-400 shrink-0" />
                          <span>{formatDate(b.startDate, lang)}</span>
                          <span>·</span>
                          <Users className="h-3 w-3 text-champagne-400 shrink-0" />
                          <span>{b.guestCount}</span>
                        </div>
                        {b.assignedCrew && (
                          <div className="flex items-center gap-1.5 truncate">
                            <Truck className="h-3 w-3 text-champagne-400 shrink-0" />
                            <span className="truncate">{b.assignedCrew}</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
                        <span className="font-serif text-base font-bold text-ink">
                          {formatCurrency(b.totalAmount, lang)}
                        </span>
                        <select
                          aria-label={t('admin.kanban.moveStage')}
                          value={b.status}
                          onChange={(e) =>
                            handleQuickTransition(b, e.target.value as BookingStatus)
                          }
                          className="rounded-lg bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 px-2 py-1 text-[10px] font-medium text-ink outline-none"
                        >
                          {ACTIVE_LIFECYCLE_STAGES.map((st) => (
                            <option key={st} value={st} className="bg-charcoal text-white">
                              {t(`statuses.${st}.label`)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="glass-strong rounded-2xl overflow-x-auto border border-black/10 dark:border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-black/10 dark:border-white/10 text-left text-xs uppercase tracking-wider text-ink-subtle">
                <th className="py-3.5 px-4">Code</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">{t('tracker.eventDates')}</th>
                <th className="py-3.5 px-4">{t('admin.kanban.crewLabel')}</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">{t('booking.summary.total')}</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs font-bold gold-text">
                    {b.trackingCode}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-ink">{b.guestName}</p>
                    <p className="text-xs text-ink-muted">
                      {t(`eventTypes.${b.eventType}`, { defaultValue: b.eventType })} · {b.guestCount}{' '}
                      {t('common.guests')}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-ink-muted">
                    {formatDate(b.startDate, lang)}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-ink-muted">
                    {b.assignedCrew || '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-ink">
                    {formatCurrency(b.totalAmount, lang)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(b)}
                        className="rounded-lg glass-panel px-2.5 py-1.5 text-xs font-medium text-ink hover:border-champagne-400"
                      >
                        {t('common.edit')}
                      </button>
                      <Link
                        to={`/track/${b.trackingCode}`}
                        target="_blank"
                        className="rounded-lg bg-champagne-400/15 px-2.5 py-1.5 text-xs font-semibold text-champagne-600 dark:text-champagne-300"
                      >
                        Live
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Dispatch Crew & Bilingual Live Note Modal */}
      <Modal
        open={Boolean(editingBooking)}
        onClose={() => setEditingBooking(null)}
        title={t('admin.kanban.updateModalTitle')}
        subtitle={editingBooking ? `${editingBooking.trackingCode} · ${editingBooking.guestName}` : ''}
      >
        <form onSubmit={handleModalSave} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1.5">
              {t('admin.kanban.moveStage')}
            </label>
            <select
              value={targetStatus}
              onChange={(e) => setTargetStatus(e.target.value as BookingStatus)}
              className="luxury-input"
            >
              {ACTIVE_LIFECYCLE_STAGES.map((st) => (
                <option key={st} value={st} className="bg-charcoal text-white">
                  {t(`statuses.${st}.label`)} — {t(`statuses.${st}.short`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1.5">
              {t('admin.kanban.assignedCrew')}
            </label>
            <input
              value={crewInput}
              onChange={(e) => setCrewInput(e.target.value)}
              placeholder="Marc-Antoine Delacroix — Fleet #02"
              className="luxury-input"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1.5">
              {t('admin.kanban.noteEn')}
            </label>
            <textarea
              rows={2}
              value={noteEn}
              onChange={(e) => setNoteEn(e.target.value)}
              className="luxury-input resize-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-ink-muted mb-1.5">
              {t('admin.kanban.noteFr')}
            </label>
            <textarea
              rows={2}
              value={noteFr}
              onChange={(e) => setNoteFr(e.target.value)}
              className="luxury-input resize-none"
            />
          </div>

          <div className="pt-3 flex justify-end gap-3">
            <MagneticButton variant="glass" type="button" onClick={() => setEditingBooking(null)}>
              {t('common.cancel')}
            </MagneticButton>
            <MagneticButton type="submit" disabled={updateStatus.isPending}>
              {t('admin.kanban.saveTransition')}
            </MagneticButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
