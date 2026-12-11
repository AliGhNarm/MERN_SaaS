import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DollarSign, Shield, Activity, Percent, TrendingUp, Users } from 'lucide-react';
import { useAdminAnalytics } from '@/hooks/useAdmin';
import { formatCurrency, formatMonthLabel, loc } from '@/lib/format';
import { GlassCard } from '@/components/ui/GlassCard';

const CHART_COLORS = ['#D4AF37', '#E6C6BE', '#38BDF8', '#34D399', '#A78BFA', '#F59E0B'];

export const AnalyticsView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { data, isLoading } = useAdminAnalytics();

  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-36 rounded-2xl glass-panel animate-pulse" />
        ))}
      </div>
    );
  }

  const kpiCards = [
    {
      label: t('admin.analytics.totalRevenue'),
      value: formatCurrency(data.kpis.totalRevenue, lang),
      icon: <DollarSign className="h-5 w-5 text-champagne-400" />,
    },
    {
      label: t('admin.analytics.depositHoldings'),
      value: formatCurrency(data.kpis.depositHoldings, lang),
      icon: <Shield className="h-5 w-5 text-emerald-400" />,
    },
    {
      label: t('admin.analytics.activeEvents'),
      value: String(data.kpis.activeEventsCount),
      icon: <Activity className="h-5 w-5 text-sky-400" />,
    },
    {
      label: t('admin.analytics.utilization'),
      value: `${data.kpis.overallUtilization}%`,
      icon: <Percent className="h-5 w-5 text-amber-400" />,
    },
    {
      label: t('admin.analytics.avgOrder'),
      value: formatCurrency(data.kpis.averageOrderValue, lang),
      icon: <TrendingUp className="h-5 w-5 text-rosequartz" />,
    },
    {
      label: t('admin.analytics.totalClients'),
      value: String(data.kpis.clientsCount),
      icon: <Users className="h-5 w-5 text-purple-400" />,
    },
  ];

  const monthlyData = data.monthlyRevenue.map((m) => ({
    ...m,
    label: formatMonthLabel(m.month, lang),
  }));

  const topPackagesData = data.topPackages.map((p) => ({
    name: loc(p, 'name', lang),
    revenue: p.revenue,
    bookings: p.bookings,
  }));

  const utilizationData = data.categoryUtilization.map((c) => ({
    name: loc(c, 'name', lang),
    utilizationRate: c.utilizationRate,
  }));

  const eventMixData = data.eventCategories.map((e) => ({
    name: t(`eventTypes.${e.eventType}`, { defaultValue: e.eventType }),
    value: e.count,
    revenue: e.revenue,
  }));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((kpi) => (
          <GlassCard key={kpi.label} strong className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-ink-muted">{kpi.label}</p>
              <p className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-ink">
                {kpi.value}
              </p>
            </div>
            <div className="h-12 w-12 rounded-2xl glass-panel flex items-center justify-center shrink-0">
              {kpi.icon}
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <GlassCard strong padding="lg" className="lg:col-span-7">
          <h3 className="font-serif text-2xl font-semibold text-ink mb-6">
            {t('admin.analytics.revenueTrend')}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(160,160,160,0.14)" />
                <XAxis dataKey="label" stroke="#8C857A" fontSize={12} />
                <YAxis stroke="#8C857A" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121215',
                    border: '1px solid rgba(212,175,55,0.35)',
                    borderRadius: '14px',
                    color: '#FAF8F5',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name={t('admin.analytics.revenueLabel')}
                  stroke="#D4AF37"
                  strokeWidth={2.5}
                  fill="url(#goldArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard strong padding="lg" className="lg:col-span-5">
          <h3 className="font-serif text-2xl font-semibold text-ink mb-6">
            {t('admin.analytics.peakCategories')}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={eventMixData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {eventMixData.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121215',
                    border: '1px solid rgba(212,175,55,0.35)',
                    borderRadius: '14px',
                    color: '#FAF8F5',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {eventMixData.map((entry, idx) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                />
                {entry.name} ({entry.value})
              </span>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard strong padding="lg">
          <h3 className="font-serif text-2xl font-semibold text-ink mb-6">
            {t('admin.analytics.topPackages')}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topPackagesData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(160,160,160,0.14)" />
                <XAxis type="number" stroke="#8C857A" fontSize={12} />
                <YAxis type="category" dataKey="name" width={150} stroke="#8C857A" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121215',
                    border: '1px solid rgba(212,175,55,0.35)',
                    borderRadius: '14px',
                    color: '#FAF8F5',
                  }}
                />
                <Bar
                  dataKey="revenue"
                  name={t('admin.analytics.revenueLabel')}
                  fill="#D4AF37"
                  radius={[0, 10, 10, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard strong padding="lg">
          <h3 className="font-serif text-2xl font-semibold text-ink mb-6">
            {t('admin.analytics.categoryUtil')}
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilizationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(160,160,160,0.14)" />
                <XAxis dataKey="name" stroke="#8C857A" fontSize={10} interval={0} angle={-12} textAnchor="end" height={55} />
                <YAxis stroke="#8C857A" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121215',
                    border: '1px solid rgba(212,175,55,0.35)',
                    borderRadius: '14px',
                    color: '#FAF8F5',
                  }}
                />
                <Bar
                  dataKey="utilizationRate"
                  name={t('admin.analytics.utilizationLabel')}
                  fill="#E6C6BE"
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
