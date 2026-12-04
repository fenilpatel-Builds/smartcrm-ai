import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import {
  Users,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  Clock,
  DollarSign,
  Calendar,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle,
  RefreshCw,
  Kanban,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  BarChart,
  Bar,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const CustomTooltip = ({ active, payload, label, valuePrefix = '', valueSuffix = '' }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-950/95 backdrop-blur-md border border-slate-800 rounded-xl px-3.5 py-2.5 shadow-2xl text-xs text-white min-w-[150px]">
      {label && <p className="font-bold text-slate-300 mb-1.5 border-b border-slate-800 pb-1">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.fill || '#0d9488' }}
              />
              {entry.name}:
            </span>
            <span className="font-bold text-white tabular-nums">
              {entry.dataKey === 'revenue' || entry.dataKey === 'estimatedMRR' || entry.dataKey === 'value' || entry.dataKey === 'avgTicket'
                ? `$${Number(entry.value || 0).toLocaleString()}`
                : `${valuePrefix}${Number(entry.value || 0).toLocaleString()}${valueSuffix}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [insightTab, setInsightTab] = useState('risk'); // 'risk' | 'lifecycle' | 'sources'

  const fetchDashboardData = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      const response = await api.get('/analytics/dashboard');
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 animate-pulse" />
          <div className="h-80 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 animate-pulse" />
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const revenueTrend = data?.revenueTrend || [];
  const subscriptionDistribution = data?.subscriptionDistribution || [];
  const planRevenue = data?.planRevenue || [];
  const customerLifecycle = data?.customerLifecycle || [];
  const aiRiskDistribution = data?.aiRiskDistribution || [];
  const dealPipelineSummary = data?.dealPipelineSummary || [];
  const customerSources = data?.customerSources || [];
  const highRiskInsights = data?.highRiskInsights || [];
  const upcomingRenewalsList = data?.upcomingRenewalsList || [];
  const recentActivities = data?.recentActivities || [];

  const PIE_COLORS = ['#0d9488', '#38bdf8', '#f59e0b', '#f43f5e', '#8b5cf6'];
  const RISK_COLORS = {
    'Low Risk': '#10b981',
    'Medium Risk': '#f59e0b',
    'High Risk': '#f43f5e',
  };

  const totalSubCount = subscriptionDistribution.reduce((sum, s) => sum + (s.value || 0), 0);
  const retentionHealthPct = kpis.totalCustomers?.value
    ? Math.round(
        ((kpis.totalCustomers.value - (kpis.highRiskCustomers?.count || 0)) / kpis.totalCustomers.value) * 100
      )
    : 100;
  const activeRatioPct = kpis.totalCustomers?.value
    ? Math.round(((kpis.activeCustomers?.value || 0) / kpis.totalCustomers.value) * 100)
    : 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Executive Command Header */}
      <div className="animate-fade-in-up relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-r from-white via-teal-50/40 to-emerald-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                <span className="relative flex h-2 w-2">
                  <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Live Workspace Sync
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                ARPU: <strong className="text-slate-800 dark:text-slate-200">{kpis.arpu?.label || '$0'}</strong>
                {' • '}
                Est. LTV: <strong className="text-slate-800 dark:text-slate-200">{kpis.ltv?.label || '$0'}</strong>
                {' • '}
                Pipeline: <strong className="text-teal-600 dark:text-teal-400">{kpis.pipelineValue?.label || '$0'}</strong>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Revenue &amp; Customer Operations
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Real-time normalized recurring revenue, sales pipeline velocity, and AI retention telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing}
              className="bg-white/80 dark:bg-slate-900/80"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-teal-600' : ''}`} />
              Refresh
            </Button>
            <Link to="/deals">
              <Button variant="outline" size="sm" className="bg-white/80 dark:bg-slate-900/80">
                <Kanban className="w-3.5 h-3.5 text-indigo-500" />
                Sales Pipeline
              </Button>
            </Link>
            <Link to="/customers">
              <Button variant="outline" size="sm" className="bg-white/80 dark:bg-slate-900/80">
                <Users className="w-3.5 h-3.5 text-sky-500" />
                Customers
              </Button>
            </Link>
            <Link to="/ai-insights">
              <Button variant="primary" size="sm" className="shadow-md shadow-teal-600/20">
                <Sparkles className="w-3.5 h-3.5" />
                AI Retention Radar
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 8 Top-Level Animated KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. MRR */}
        <Card hover className="animate-fade-in-up stagger-1 border-l-4 border-l-teal-500 flex flex-col justify-between h-full p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Monthly Recurring (MRR)
              </span>
              <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                <AnimatedNumber value={kpis.mrr?.value || 0} prefix="$" decimals={2} />
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                Normalized
              </span>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Active run-rate</span>
            <span className="font-semibold text-slate-600 dark:text-slate-300">ARPU {kpis.arpu?.label || '$0'}</span>
          </div>
        </Card>

        {/* 2. ARR */}
        <Card hover className="animate-fade-in-up stagger-2 border-l-4 border-l-emerald-500 flex flex-col justify-between h-full p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Annual Recurring (ARR)
              </span>
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                <AnimatedNumber value={kpis.arr?.value || 0} prefix="$" decimals={0} />
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                MRR × 12
              </span>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Annualized projection</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">LTV {kpis.ltv?.label || '$0'}</span>
          </div>
        </Card>

        {/* 3. Total Customers */}
        <Card hover className="animate-fade-in-up stagger-3 border-l-4 border-l-sky-500 flex flex-col justify-between h-full p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Total Customers
              </span>
              <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                <AnimatedNumber value={kpis.totalCustomers?.value || 0} />
              </span>
              {kpis.totalCustomers?.change !== undefined && (
                <span
                  className={`text-[11px] font-bold flex items-center px-2 py-0.5 rounded-full ${
                    kpis.totalCustomers.isPositive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                  }`}
                >
                  {kpis.totalCustomers.isPositive ? (
                    <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                  )}
                  {kpis.totalCustomers.change}% (30d)
                </span>
              )}
            </div>
          </div>
          <div className="mt-3 pt-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Active: {kpis.activeCustomers?.value || 0} accounts</span>
              <span className="font-semibold text-sky-600">{activeRatioPct}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500 transition-all duration-700"
                style={{ width: `${activeRatioPct}%` }}
              />
            </div>
          </div>
        </Card>

        {/* 4. Active Subscriptions */}
        <Card hover className="animate-fade-in-up stagger-4 border-l-4 border-l-indigo-500 flex flex-col justify-between h-full p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Active Subscriptions
              </span>
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                <AnimatedNumber value={kpis.totalSubscriptions?.value || 0} />
              </span>
              <Badge variant="primary">Active &amp; Trial</Badge>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Excludes cancelled/paused</span>
            <Link to="/subscriptions" className="font-semibold text-indigo-600 hover:underline">
              Manage &rarr;
            </Link>
          </div>
        </Card>

        {/* 5. Upcoming Renewals */}
        <Card hover className="animate-fade-in-up stagger-5 border-l-4 border-l-amber-500 flex flex-col justify-between h-full p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Upcoming Renewals
              </span>
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                <AnimatedNumber value={kpis.upcomingRenewals?.count || 0} />
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                Next 30 days
              </span>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Renewal contract window</span>
            <Link to="/subscriptions" className="font-semibold text-amber-600 hover:underline">
              Schedule &rarr;
            </Link>
          </div>
        </Card>

        {/* 6. High-Risk Accounts */}
        <Card hover className="animate-fade-in-up stagger-6 border-l-4 border-l-rose-500 flex flex-col justify-between h-full p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                High-Risk Accounts
              </span>
              <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-2xl font-black text-rose-600 dark:text-rose-400 tabular-nums">
                <AnimatedNumber value={kpis.highRiskCustomers?.count || 0} />
              </span>
              <Badge variant="danger">AI Flagged</Badge>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Requires immediate outreach</span>
            <Link to="/ai-insights" className="font-semibold text-rose-600 hover:underline">
              Inspect &rarr;
            </Link>
          </div>
        </Card>

        {/* 7. Pending / Overdue Invoices */}
        <Card hover className="animate-fade-in-up stagger-7 border-l-4 border-l-orange-500 flex flex-col justify-between h-full p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Pending / Overdue Invoices
              </span>
              <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                <AnimatedNumber value={kpis.pendingPayments?.amount || 0} prefix="$" decimals={2} />
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-300">
                {kpis.pendingPayments?.count || 0} invoices
              </span>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Uncollected receivables</span>
            <Link to="/invoices" className="font-semibold text-orange-600 hover:underline">
              Collect &rarr;
            </Link>
          </div>
        </Card>

        {/* 8. AI Retention Health */}
        <Card hover className="animate-fade-in-up stagger-8 border-l-4 border-l-purple-500 flex flex-col justify-between h-full p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                AI Retention Health
              </span>
              <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                <AnimatedNumber value={retentionHealthPct} suffix="%" />
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                Churn: {kpis.churnRate?.label || '0%'}
              </span>
            </div>
          </div>
          <div className="mt-3 pt-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Retention stability ratio</span>
              <span className="font-semibold text-purple-600">{retentionHealthPct}/100</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-teal-500 transition-all duration-700"
                style={{ width: `${retentionHealthPct}%` }}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Primary Charts Row: Composed Revenue & Velocity + Donut Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Collected Revenue & Transaction Velocity ComposedChart */}
        <Card hover className="lg:col-span-2 animate-fade-in-up stagger-2 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-600" />
                Monthly Collected Revenue &amp; Payment Velocity
              </h3>
              <p className="text-xs text-slate-400">
                Dual-axis view of settled revenue ($) against payment volume across the last 6 months
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-600">
                <span className="w-2 h-2 rounded-full bg-teal-500" /> Revenue ($)
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-500">
                <span className="w-2 h-2 rounded-full bg-indigo-500" /> Payments (#)
              </span>
              <Badge variant="primary">Collected Only</Badge>
            </div>
          </div>
          <div className="h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={revenueTrend} margin={{ top: 10, right: 12, left: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.14} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  width={56}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => (val >= 1000 ? `$${(val / 1000).toFixed(0)}k` : `$${val}`)}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  width={34}
                  tick={{ fontSize: 10, fill: '#818cf8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  yAxisId="right"
                  dataKey="transactions"
                  name="Payments"
                  fill="#6366f1"
                  opacity={0.28}
                  barSize={24}
                  radius={[6, 6, 0, 0]}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#0d9488"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRev)"
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#0d9488' }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="avgTicket"
                  name="Avg Ticket"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#f59e0b' }}
                  strokeDasharray="4 4"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Subscription Status Distribution Donut with Centered KPI */}
        <Card hover className="animate-fade-in-up stagger-3 flex flex-col justify-between">
          <div className="mb-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Subscription Status Split
            </h3>
            <p className="text-xs text-slate-400">Active vs Trial vs Paused vs Cancelled</p>
          </div>
          <div className="relative h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={subscriptionDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {subscriptionDistribution.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Centered Donut Metric */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">{totalSubCount}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Plans</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            {subscriptionDistribution.map((item, idx) => {
              const pct = totalSubCount > 0 ? Math.round((item.value / totalSubCount) * 100) : 0;
              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="text-slate-600 dark:text-slate-300 font-medium truncate">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums ml-1">
                    {item.value} <span className="text-[10px] text-slate-400 font-normal">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Secondary Visualizations Row: 3 Equal-Height Analytical Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Plan MRR Revenue Breakdown */}
        <Card hover className="animate-fade-in-up stagger-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Estimated MRR by Plan Tier
              </h3>
              <p className="text-xs text-slate-400">Recurring revenue contribution per tier</p>
            </div>
            <Badge variant="default">{planRevenue.length} Tiers</Badge>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={planRevenue} margin={{ top: 10, right: 10, left: 6, bottom: 0 }}>
                <defs>
                  <linearGradient id="planBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0d9488" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.7} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.14} />
                <XAxis
                  dataKey="planName"
                  interval={0}
                  tickFormatter={(v) => (v.length > 12 ? v.split(' ')[0] : v)}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width={50}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => (val >= 1000 ? `$${(val / 1000).toFixed(1)}k` : `$${val}`)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="estimatedMRR" name="Estimated MRR" fill="url(#planBarGrad)" radius={[8, 8, 0, 0]} barSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* 2. Deal Pipeline Funnel Visualization */}
        <Card hover className="animate-fade-in-up stagger-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Sales Pipeline Funnel ($)
              </h3>
              <p className="text-xs text-slate-400">Active opportunity value across stages</p>
            </div>
            <Link to="/deals" className="text-xs font-bold text-teal-600 hover:text-teal-500">
              Board &rarr;
            </Link>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dealPipelineSummary}
                layout="vertical"
                margin={{ top: 4, right: 18, left: 6, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.12} horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => (val >= 1000 ? `$${(val / 1000).toFixed(0)}k` : `$${val}`)}
                />
                <YAxis
                  type="category"
                  dataKey="stage"
                  width={78}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Stage Value" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* 3. Interactive Multi-View Insights Chart (AI Risk / Lifecycle / Sources) */}
        <Card hover className="animate-fade-in-up stagger-6 flex flex-col justify-between">
          <div className="flex flex-col gap-2 mb-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Customer &amp; AI Signal Analytics
              </h3>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl text-[11px] font-bold">
              {[
                { id: 'risk', label: 'AI Risk Tiers' },
                { id: 'lifecycle', label: 'Lifecycle' },
                { id: 'sources', label: 'Channels' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setInsightTab(tab.id)}
                  className={`flex-1 py-1 px-2 rounded-lg transition-all ${
                    insightTab === tab.id
                      ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-56">
            {insightTab === 'risk' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={aiRiskDistribution} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.14} />
                  <XAxis dataKey="level" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis width={32} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip valueSuffix=" accounts" />} />
                  <Bar dataKey="count" name="Accounts" radius={[8, 8, 0, 0]} barSize={42}>
                    {aiRiskDistribution.map((entry, idx) => (
                      <Cell key={idx} fill={RISK_COLORS[entry.level] || '#0d9488'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}

            {insightTab === 'lifecycle' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={customerLifecycle} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.14} />
                  <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis width={32} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip valueSuffix=" accounts" />} />
                  <Bar dataKey="count" name="Accounts" fill="#38bdf8" radius={[8, 8, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            )}

            {insightTab === 'sources' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={customerSources} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.14} />
                  <XAxis dataKey="source" interval={0} tick={{ fontSize: 9.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis width={32} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip valueSuffix=" acquired" />} />
                  <Bar dataKey="count" name="Customers" fill="#8b5cf6" radius={[8, 8, 0, 0]} barSize={34} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Operational Grids: High-Risk Radar, Upcoming Renewals & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* High Risk Retention Radar List */}
        <Card hover className="lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-500">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  High-Risk Customer Radar
                </h3>
              </div>
              <Link to="/ai-insights" className="text-xs font-bold text-teal-600 hover:text-teal-500">
                View All &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {highRiskInsights.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">No high-risk churn signals detected.</p>
              ) : (
                highRiskInsights.map((insight) => (
                  <Link
                    key={insight._id}
                    to={`/customers/${insight.customerId?._id}`}
                    className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 hover:border-rose-400 hover:translate-x-0.5 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {insight.customerId?.name}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 shrink-0">
                        Risk {insight.riskScore}/100
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {insight.customerId?.company || 'Individual Account'}
                    </p>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden my-2">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-600"
                        style={{ width: `${Math.min(100, insight.riskScore || 0)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 leading-snug truncate">
                      {insight.riskFactors?.[0] || 'Retention intervention alert'}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </Card>

        {/* Upcoming Renewals Table */}
        <Card hover className="lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-500">
                  <Calendar className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Upcoming Renewals
                </h3>
              </div>
              <Link to="/subscriptions" className="text-xs font-bold text-teal-600 hover:text-teal-500">
                View All &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {upcomingRenewalsList.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">No subscriptions renewing in next 30 days.</p>
              ) : (
                upcomingRenewalsList.map((sub) => (
                  <div
                    key={sub._id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between hover:border-amber-400/60 transition-all"
                  >
                    <div className="truncate mr-2">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {sub.customerId?.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {sub.planId?.name} • <span className="font-semibold text-teal-600 dark:text-teal-400">${sub.amount}</span>/{sub.billingFrequency}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        {new Date(sub.nextRenewalDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>

        {/* Recent Operational Activities */}
        <Card hover className="lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-500">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Recent Interactions
                </h3>
              </div>
              <Link to="/communication" className="text-xs font-bold text-teal-600 hover:text-teal-500">
                Feed &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {recentActivities.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">No recent interactions logged.</p>
              ) : (
                recentActivities.slice(0, 5).map((act) => (
                  <div
                    key={act._id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 hover:border-teal-400/60 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-900 dark:text-white truncate">
                        {act.subject}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {new Date(act.interactionDate).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 truncate">
                      {act.customerId?.name} • by <span className="font-medium text-slate-700 dark:text-slate-300">{act.userId?.name || 'Team member'}</span>
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
