import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, Globe, Save, ExternalLink } from 'lucide-react';
import { useAdminClients, useUpdateClientNotes } from '@/hooks/useAdmin';
import { useUIStore } from '@/store/useUIStore';
import { formatCurrency, formatDate } from '@/lib/format';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MagneticButton } from '@/components/ui/MagneticButton';

export const ClientCrmView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { pushToast } = useUIStore();
  const { data: clients = [], isLoading } = useAdminClients();
  const updateNotes = useUpdateClientNotes();
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-56 rounded-2xl glass-panel animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-3xl font-medium text-ink">{t('admin.crm.title')}</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {clients.map((client) => {
          const noteValue =
            draftNotes[client.id] !== undefined ? draftNotes[client.id] : client.notes || '';

          return (
            <GlassCard key={client.id} strong padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-ink">{client.fullName}</h3>
                  <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-champagne-400" />
                      {client.email}
                    </span>
                    {client.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-champagne-400" />
                        {client.phone}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 uppercase">
                      <Globe className="h-3.5 w-3.5 text-champagne-400" />
                      {client.preferredLang}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-[10px] uppercase tracking-wider text-ink-subtle">
                    {t('admin.crm.ltv')}
                  </span>
                  <span className="font-serif text-2xl font-bold gold-text">
                    {formatCurrency(client.ltv, lang)}
                  </span>
                  <span className="block text-[11px] text-ink-muted">
                    {t('admin.crm.bookingsCount', { count: client.bookingCount })}
                  </span>
                </div>
              </div>

              {/* Recent Bookings Pills */}
              {client.bookings.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-black/10 dark:border-white/10">
                  {client.bookings.slice(0, 3).map((b) => (
                    <Link
                      key={b.id}
                      to={`/track/${b.trackingCode}`}
                      target="_blank"
                      className="inline-flex items-center gap-2 rounded-xl glass-panel px-3 py-1.5 text-xs hover:border-champagne-400/50 transition-colors"
                    >
                      <span className="font-mono font-semibold text-champagne-500 dark:text-champagne-300">
                        {b.trackingCode}
                      </span>
                      <span className="text-ink-muted">{formatDate(b.startDate, lang)}</span>
                      <StatusBadge status={b.status} />
                      <ExternalLink className="h-3 w-3 text-ink-subtle" />
                    </Link>
                  ))}
                </div>
              )}

              {/* Editable CRM Notes */}
              <div className="space-y-2 pt-2 border-t border-black/10 dark:border-white/10">
                <label className="block text-[11px] uppercase tracking-wider text-ink-subtle">
                  {t('admin.crm.notes')}
                </label>
                <textarea
                  rows={2}
                  value={noteValue}
                  onChange={(e) =>
                    setDraftNotes((prev) => ({ ...prev, [client.id]: e.target.value }))
                  }
                  placeholder={t('admin.crm.noNotes')}
                  className="luxury-input text-xs resize-none"
                />
                <div className="flex justify-end">
                  <MagneticButton
                    variant="glass"
                    size="sm"
                    disabled={updateNotes.isPending}
                    onClick={async () => {
                      await updateNotes.mutateAsync({
                        id: client.id,
                        notes: noteValue.trim() || null,
                      });
                      pushToast(t('dashboard.savedSuccess'), 'success');
                    }}
                  >
                    <Save className="h-3.5 w-3.5 text-champagne-400" />
                    {t('admin.crm.saveNotes')}
                  </MagneticButton>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};
