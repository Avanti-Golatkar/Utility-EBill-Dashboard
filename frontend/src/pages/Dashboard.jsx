import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import KPICard from '../components/ui/KPICard';
import { DeliveryFunnelChart } from '../components/charts/DeliveryFunnel';
import { DataQualityIndexChart } from '../components/charts/AnomalyTrend';
import { ChannelAreaChart, ChannelPieChart } from '../components/charts/ChannelMetrics';
import { formatNumber, formatPercent, ANOMALY_LABELS } from '../utils/formatters';

// ── KPI icon helpers ──────────────────────────────────────────────────────────
const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
    <path d={d} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ── Skeleton loader ───────────────────────────────────────────────────────────
const Skeleton = ({ h = 'h-60' }) => (
  <div className={`${h} bg-surface-border/30 rounded-lg animate-pulse`}/>
);

export default function Dashboard() {
  const [overview,       setOverview]       = useState(null);
  const [trends,         setTrends]         = useState(null);
  const [channelMetrics, setChannelMetrics] = useState(null);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [ov, tr, ch] = await Promise.all([
          dashboardAPI.getOverview(),
          dashboardAPI.getTrends(),
          dashboardAPI.getChannelMetrics(),
        ]);
        setOverview(ov.data);
        setTrends(tr.data);
        setChannelMetrics(ch.data);
      } catch { setError('Failed to load dashboard data. Is the backend running?'); }
      finally  { setLoading(false); }
    };
    fetchAll();
  }, []);

  const kpis = overview?.kpis;

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── Page heading ──────────────────────────────────────────────── */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Macro Health Overview</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Bill delivery analytics across all channels and billing cycles
        </p>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Records"
          value={loading ? '—' : formatNumber(kpis?.totalRecords)}
          subtitle="Historical bill deliveries"
          loading={loading}
          icon={<Icon d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>}
        />
        <KPICard
          title="Unique Customers"
          value={loading ? '—' : formatNumber(kpis?.totalCustomers)}
          subtitle="Contract accounts"
          loading={loading}
          icon={<Icon d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75M9 7a4 4 0 100 8 4 4 0 000-8z"/>}
        />
        <KPICard
          title="Delivery Success Rate"
          value={loading ? '—' : formatPercent(kpis?.successRate)}
          subtitle="WhatsApp primary channel"
          loading={loading}
          icon={<Icon d="M20 6L9 17l-5-5"/>}
        />
        <KPICard
          title="Flagged Anomalies"
          value={loading ? '—' : formatNumber(kpis?.totalAnomalies)}
          subtitle={kpis?.topAnomalyType ? `${ANOMALY_LABELS[kpis.topAnomalyType]} most common` : 'Across all types'}
          loading={loading}
          icon={<Icon d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01"/>}
        />
      </div>

      {/* ── 1. Delivery Funnel ────────────────────────────────────────── */}
      <div className="card">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-white">Delivery Funnel</h2>
          <p className="text-xs text-slate-500">
            Bills delivered per channel vs failed — monthly breakdown
          </p>
        </div>
        {loading ? <Skeleton h="h-72"/> : (
          <DeliveryFunnelChart data={trends?.funnelData || []}/>
        )}
      </div>

      {/* ── 2. Data Quality Index ─────────────────────────────────────── */}
      <div className="card">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-white">Data Quality Index</h2>
          <p className="text-xs text-slate-500">
            Month-over-month volume of flagged customer accounts
          </p>
        </div>
        {loading ? <Skeleton h="h-56"/> : (
          <DataQualityIndexChart data={trends?.dqiTrend || []}/>
        )}
      </div>

      {/* ── 3. Channel Split + 4. Channel Migration (side by side) ───── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        <div className="card">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-white">Channel Split</h2>
            <p className="text-xs text-slate-500">Overall delivery distribution</p>
          </div>
          {loading ? <Skeleton h="h-48"/> : (
            <ChannelPieChart data={channelMetrics?.channelDistribution || []}/>
          )}
        </div>

        <div className="card lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-white">Channel Migration</h2>
            <p className="text-xs text-slate-500">
              WhatsApp → Email → SMS fallback volume per billing cycle
            </p>
          </div>
          {loading ? <Skeleton h="h-60"/> : (
            <ChannelAreaChart data={channelMetrics?.channelData || []}/>
          )}
        </div>
      </div>
    </div>
  );
}
