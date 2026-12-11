import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { Kanban, Package, BarChart3, Users, Shield } from 'lucide-react';
import { getSocket } from '@/lib/socket';
import { KanbanBoard } from './KanbanBoard';
import { InventoryManager } from './InventoryManager';
import { AnalyticsView } from './AnalyticsView';
import { ClientCrmView } from './ClientCrmView';
import { cn } from '@/lib/utils';

type AdminTab = 'operations' | 'inventory' | 'analytics' | 'clients';

export const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<AdminTab>('operations');

  // Subscribe to real-time admin operations room
  useEffect(() => {
    const socket = getSocket();
    const join = () => socket.emit('join:admin');
    if (socket.connected) join();

    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    };

    socket.on('connect', join);
    socket.on('admin:booking_created', refresh);
    socket.on('admin:booking_updated', refresh);

    return () => {
      socket.emit('leave:admin');
      socket.off('connect', join);
      socket.off('admin:booking_created', refresh);
      socket.off('admin:booking_updated', refresh);
    };
  }, [queryClient]);

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'operations', label: t('admin.tabs.operations'), icon: <Kanban className="h-4 w-4" /> },
    { id: 'inventory', label: t('admin.tabs.inventory'), icon: <Package className="h-4 w-4" /> },
    { id: 'analytics', label: t('admin.tabs.analytics'), icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'clients', label: t('admin.tabs.clients'), icon: <Users className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-28 pb-20 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-champagne-500 dark:text-champagne-300">
            <Shield className="h-3.5 w-3.5" />
            {t('admin.eyebrow')}
          </span>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-ink">
            {t('admin.title')}
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full glass-panel px-4 py-2 text-xs font-medium text-emerald-500 dark:text-emerald-300 self-start md:self-auto">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
          {t('admin.liveFeed')}
        </div>
      </div>

      {/* Main Tab Switcher */}
      <div className="flex flex-wrap gap-2 glass-panel p-1.5 rounded-2xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all',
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

      {/* Active View */}
      {activeTab === 'operations' && <KanbanBoard />}
      {activeTab === 'inventory' && <InventoryManager />}
      {activeTab === 'analytics' && <AnalyticsView />}
      {activeTab === 'clients' && <ClientCrmView />}
    </div>
  );
};
