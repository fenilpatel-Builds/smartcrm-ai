import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import {
  BarChart3,
  Download,
  DollarSign,
  Users,
  AlertTriangle,
  CreditCard,
  TrendingUp,
  PieChart as PieIcon,
} from 'lucide-react';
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
import { toast } from 'sonner';

const METHOD_COLORS = ['#0d9488', '#6366f1', '#38bdf8', '#f59e0b', '#ec4899'];

const ReportTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-950/95 backdrop-blur-md border border-slate-800 rounded-xl px-3.5 py-2.5 shadow-xl text-xs text-white">
      {label && <p className="font-bold text-slate-300 mb-1 border-b border-slate-800 pb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-0.5">
          <span className="text-slate-400">{entry.name}:</span>
          <span className="font-bold tabular-nums">
            {entry.dataKey === 'collected' || entry.dataKey === 'amount'
              ? `$${Number(entry.value || 0).toLocaleString()}`
              : Number(entry.value || 0).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};

export const Reports = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('all'); // Default to all-time so full history is rich

  const fetchReports = async () => {
    setLoading(true);
    try {
      let startDate = '';
      const now = new Date();

      if (dateRange === '7d') {
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      } else if (dateRange === '30d') {
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      } else if (dateRange === 'month') {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      } else if (dateRange === 'year') {
        startDate = new Date(now.getFullYear(), 0, 1).toISOString();
      }

      const res = await api.get('/analytics/reports', {
        params: {
          startDate: startDate || undefined,
          endDate: now.toISOString(),
        },
      });

      if (res.data.success) {
        setReportData(res.data.data);
      }
    } catch (e) {
      toast.error('Failed to load report analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [dateRange]);

  const handleExportCSV = () => {
    if (!reportData) return;
    const { customerAcquisitions } = reportData;
    let csv = 'Customer,Email,Company,Source,Status,Created At\n';
    customerAcquisitions?.forEach((c) => {
      csv += `"${c.name}","${c.email}","${c.company || ''}","${c.source}","${c.lifecycleStatus}","${new Date(
        c.createdAt
      ).toLocaleDateString()}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_acquisitions_${dateRange}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Report exported to CSV');
  };

  const summary = reportData?.summary || {};
  const revenueByPeriod = reportData?.revenueByPeriod || [];
  const paymentMethodBreakdown = reportData?.paymentMethodBreakdown || [];
  const sourceBreakdown = reportData?.sourceBreakdown || [];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="animate-fade-in-up flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-teal-600" />
            Financial &amp; Retention Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Audited payment collections, gateway method breakdown, acquisition channels, and retention performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl text-xs">
            {[
              { id: '7d', label: '7D' },
              { id: '30d', label: '30D' },
              { id: 'month', label: 'This Month' },
              { id: 'year', label: 'This Year' },
              { id: 'all', label: 'All Time' },
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setDateRange(btn.id)}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  dateRange === btn.id
                    ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card hover className="animate-fade-in-up stagger-1 border-l-4 border-l-teal-500 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Collected</span>
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            <AnimatedNumber value={summary.totalCollected || 0} prefix="$" decimals={2} />
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Actual settled receipts</p>
        </Card>

        <Card hover className="animate-fade-in-up stagger-2 border-l-4 border-l-sky-500 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Customers Acquired</span>
            <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            <AnimatedNumber value={summary.totalAcquired || 0} />
          </p>
          <p className="text-[11px] text-slate-400 mt-1">New accounts added in period</p>
        </Card>

        <Card hover className="animate-fade-in-up stagger-3 border-l-4 border-l-indigo-500 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Subscriptions</span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2 tabular-nums">
            <AnimatedNumber value={summary.totalSubscriptions || 0} />
          </p>
          <p className="text-[11px] text-slate-400 mt-1">In current organization catalog</p>
        </Card>

        <Card hover className="animate-fade-in-up stagger-4 border-l-4 border-l-rose-500 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Calculated Churn Rate</span>
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-2 tabular-nums">
            <AnimatedNumber value={summary.churnRate || 0} suffix="%" decimals={1} />
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Churned vs Acquired volume</p>
        </Card>
      </div>

      {/* Interactive Report Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Settled Collections Timeline */}
        <Card hover className="lg:col-span-2 animate-fade-in-up stagger-3">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-600" />
                Settled Collections Timeline
              </h3>
              <p className="text-xs text-slate-400">Cash collected across selected interval</p>
            </div>
            <Badge variant="primary">{revenueByPeriod.length} Months</Badge>
          </div>
          <div className="h-64">
            {revenueByPeriod.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No payment collections in selected date range.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueByPeriod} margin={{ top: 10, right: 12, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="repRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.14} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis
                    width={58}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`)}
                  />
                  <Tooltip content={<ReportTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="collected"
                    name="Collected"
                    stroke="#0d9488"
                    strokeWidth={3}
                    fill="url(#repRevGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* 2. Payment Method Mix Donut */}
        <Card hover className="animate-fade-in-up stagger-4 flex flex-col justify-between">
          <div className="mb-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-indigo-500" />
              Payment Method Breakdown
            </h3>
            <p className="text-xs text-slate-400">Settlement share by payment rail</p>
          </div>
          <div className="h-48">
            {paymentMethodBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No payment method records.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMethodBreakdown}
                    dataKey="amount"
                    nameKey="method"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {paymentMethodBreakdown.map((entry, idx) => (
                      <Cell key={idx} fill={METHOD_COLORS[idx % METHOD_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ReportTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            {paymentMethodBreakdown.map((pm, idx) => (
              <div key={pm.method} className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: METHOD_COLORS[idx % METHOD_COLORS.length] }}
                  />
                  {pm.method} ({pm.count})
                </span>
                <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                  ${pm.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Acquisition Sources Chart + Table Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card hover className="lg:col-span-1 animate-fade-in-up stagger-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Acquisitions by Channel
            </h3>
            <p className="text-xs text-slate-400">Lead-to-customer origin breakdown</p>
          </div>
          <div className="h-64">
            {sourceBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No source data in selected period.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceBreakdown} layout="vertical" margin={{ top: 5, right: 16, left: 6, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.12} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="source" width={76} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ReportTooltip />} />
                  <Bar dataKey="count" name="Customers" fill="#38bdf8" radius={[0, 6, 6, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Customer Acquisitions Breakdown Table */}
        <Card className="lg:col-span-2 p-0 overflow-hidden animate-fade-in-up stagger-6">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Customer Acquisitions Breakdown ({reportData?.customerAcquisitions?.length || 0})
            </h3>
          </div>
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-slate-500 uppercase sticky top-0">
                <tr>
                  <th className="py-2.5 px-4">Customer</th>
                  <th className="py-2.5 px-4">Company</th>
                  <th className="py-2.5 px-4">Source</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Date Acquired</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  [1, 2, 3].map((i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="p-4">
                        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded" />
                      </td>
                    </tr>
                  ))
                ) : reportData?.customerAcquisitions?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400">
                      No customer acquisitions recorded for this interval.
                    </td>
                  </tr>
                ) : (
                  reportData?.customerAcquisitions?.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{c.name}</td>
                      <td className="py-3 px-4 text-slate-500">{c.company || '—'}</td>
                      <td className="py-3 px-4 capitalize text-slate-500">{c.source}</td>
                      <td className="py-3 px-4">
                        <Badge variant={c.lifecycleStatus === 'customer' ? 'success' : 'default'}>
                          {c.lifecycleStatus}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
