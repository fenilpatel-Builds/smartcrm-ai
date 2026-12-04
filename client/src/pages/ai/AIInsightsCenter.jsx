import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import {
  Sparkles,
  AlertTriangle,
  TrendingUp,
  Bot,
  Send,
  User,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { toast } from 'sonner';

const renderFormattedText = (text) => {
  if (!text) return null;
  const lines = text.split('\n');
  return (
    <div className="space-y-1 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
        const clean = isBullet ? trimmed.slice(2) : trimmed;
        const parts = clean.split(/(\*\*[^*]+\*\*)/g);
        const parsed = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-semibold text-slate-900 dark:text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });
        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-1.5 ml-1">
              <span className="text-teal-500 font-bold">•</span>
              <span>{parsed}</span>
            </div>
          );
        }
        return <p key={idx}>{parsed}</p>;
      })}
    </div>
  );
};

export const AIInsightsCenter = () => {
  const [highRiskList, setHighRiskList] = useState([]);
  const [upsellList, setUpsellList] = useState([]);
  const [riskDistribution, setRiskDistribution] = useState([]);
  const [loading, setLoading] = useState(true);

  // Embedded Assistant State
  const [assistantMessages, setAssistantMessages] = useState([
    {
      sender: 'assistant',
      text: 'Hello! I am your SmartCRM Business Assistant. Ask me questions about MRR, renewals, high-risk churn, or overdue balances.',
    },
  ]);
  const [queryInput, setQueryInput] = useState('');
  const [assistantLoading, setAssistantLoading] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const [riskRes, upsellRes, dashRes] = await Promise.all([
        api.get('/insights/high-risk'),
        api.get('/insights/recommendations'),
        api.get('/analytics/dashboard'),
      ]);
      if (riskRes.data.success) setHighRiskList(riskRes.data.data || []);
      if (upsellRes.data.success) setUpsellList(upsellRes.data.data || []);
      if (dashRes.data.success) setRiskDistribution(dashRes.data.data?.aiRiskDistribution || []);
    } catch (e) {
      toast.error('Failed to load AI insights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const handleAssistantSubmit = async (e, directQuery) => {
    if (e) e.preventDefault();
    const q = directQuery || queryInput;
    if (!q.trim() || assistantLoading) return;

    setAssistantMessages((prev) => [...prev, { sender: 'user', text: q }]);
    setQueryInput('');
    setAssistantLoading(true);

    try {
      const res = await api.post('/insights/assistant', { query: q });
      if (res.data.success) {
        setAssistantMessages((prev) => [
          ...prev,
          {
            sender: 'assistant',
            text: res.data.data.answer,
            data: res.data.data.data,
          },
        ]);
      }
    } catch (err) {
      setAssistantMessages((prev) => [
        ...prev,
        { sender: 'assistant', text: 'Error querying CRM database.' },
      ]);
    } finally {
      setAssistantLoading(false);
    }
  };

  const RISK_COLORS = {
    'Low Risk': '#10b981',
    'Medium Risk': '#f59e0b',
    'High Risk': '#f43f5e',
  };

  const totalMonitored = riskDistribution.reduce((sum, r) => sum + (r.count || 0), 0);

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="animate-fade-in-up flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-400 text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              AI Retention &amp; Revenue Radar
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Proactive churn signal detection, expansion opportunities, and natural language workspace intelligence.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="danger">{highRiskList.length} At-Risk</Badge>
          <Badge variant="primary">{upsellList.length} Expansion Ready</Badge>
        </div>
      </div>

      {/* Top Row: Risk Distribution Chart + Summary KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card hover className="lg:col-span-2 animate-fade-in-up stagger-1">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Workspace Churn Risk Distribution
              </h3>
              <p className="text-xs text-slate-400">AI heuristic segmentation across {totalMonitored} scored accounts</p>
            </div>
            <Badge variant="default">0–100 Risk Scoring</Badge>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDistribution} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.14} />
                <XAxis dataKey="level" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis width={34} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '10px',
                    border: '1px solid #1e293b',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Accounts" radius={[8, 8, 0, 0]} barSize={56}>
                  {riskDistribution.map((entry, idx) => (
                    <Cell key={idx} fill={RISK_COLORS[entry.level] || '#0d9488'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-4 animate-fade-in-up stagger-2">
          <Card hover className="border-l-4 border-l-rose-500 p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">High-Risk Alerts</span>
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-3xl font-black text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
              <AnimatedNumber value={highRiskList.length} />
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Immediate retention intervention suggested</p>
          </Card>

          <Card hover className="border-l-4 border-l-emerald-500 p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Expansion / Upsell Ready</span>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
              <AnimatedNumber value={upsellList.length} />
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Healthy accounts eligible for tier upgrade</p>
          </Card>
        </div>
      </div>

      {/* High-Risk Accounts Section */}
      <Card className="p-0 overflow-hidden border-t-4 border-t-rose-500 animate-fade-in-up stagger-3">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Retention Radar: Flagged At-Risk Accounts
              </h3>
              <p className="text-xs text-slate-400">
                Accounts with payment delays, renewal proximity without contact, or low interaction velocity.
              </p>
            </div>
          </div>
          <Badge variant="danger">{highRiskList.length} Accounts Monitored</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 uppercase">
              <tr>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Risk Score Meter</th>
                <th className="py-3 px-4">Primary Risk Factors</th>
                <th className="py-3 px-4">Recommended Retention Action</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                [1, 2, 3].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="p-4">
                      <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md" />
                    </td>
                  </tr>
                ))
              ) : highRiskList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-400">
                    No high-risk customer signals currently detected.
                  </td>
                </tr>
              ) : (
                highRiskList.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/customers/${item.customerId?._id}`}
                        className="font-bold text-slate-900 dark:text-white hover:text-teal-600 flex items-center gap-1"
                      >
                        {item.customerId?.name}
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </Link>
                      <p className="text-[11px] text-slate-400">{item.customerId?.company}</p>
                    </td>
                    <td className="py-3.5 px-4 min-w-[160px]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-black text-rose-600 dark:text-rose-400">{item.riskScore} / 100</span>
                        <span className="text-[10px] font-bold uppercase text-rose-500">{item.riskLevel}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-600"
                          style={{ width: `${Math.min(100, item.riskScore || 0)}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 max-w-xs">
                      {item.riskFactors?.[0] || 'Inactivity'}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-teal-700 dark:text-teal-400 max-w-xs">
                      {item.recommendations?.[0] || 'Reach out to account'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link to={`/customers/${item.customerId?._id}`}>
                        <Button variant="outline" size="sm">
                          Review Account
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Upsell & Expansion Opportunities */}
      {upsellList.length > 0 && (
        <Card className="p-0 overflow-hidden border-t-4 border-t-emerald-500 animate-fade-in-up stagger-4">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Smart Expansion &amp; Upsell Signals
                </h3>
                <p className="text-xs text-slate-400">
                  Healthy, engaged accounts demonstrating strong upgrade readiness
                </p>
              </div>
            </div>
            <Badge variant="primary">{upsellList.length} Opportunities</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
            {upsellList.slice(0, 6).map((up) => (
              <Link
                key={up._id}
                to={`/customers/${up.customerId?._id}`}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 hover:border-emerald-400 transition-all"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                    {up.customerId?.name}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Upsell Fit
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">{up.customerId?.company || 'Account'}</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium mt-2 line-clamp-2">
                  {up.upsellOptions?.[0]?.reason || up.recommendations?.[0] || 'Candidate for annual or enterprise tier upgrade.'}
                </p>
                {up.upsellOptions?.[0]?.recommendedPlan && (
                  <p className="text-[10px] font-bold text-teal-600 dark:text-teal-400 mt-2">
                    Target: {up.upsellOptions[0].recommendedPlan} (+${up.upsellOptions[0].potentialAdditionalRevenue || 0}/mo)
                  </p>
                )}
              </Link>
            ))}
          </div>
        </Card>
      )}

      {/* Natural Language AI Assistant Chat */}
      <Card className="border-t-4 border-t-teal-500 p-6 space-y-4 animate-fade-in-up stagger-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-teal-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Interactive AI Business Assistant
              </h3>
              <p className="text-xs text-slate-400">
                Queries your authorized MongoDB records in real time to calculate live metrics.
              </p>
            </div>
          </div>
        </div>

        {/* Quick query pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 text-xs">
          {[
            'What is our current MRR?',
            'Which customers are at high risk of churn?',
            'Which customers have overdue payments?',
            'Which subscriptions expire this week?',
            'Who should we contact today?',
          ].map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleAssistantSubmit(null, prompt)}
              className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950 text-slate-700 dark:text-slate-300 text-xs font-medium whitespace-nowrap transition border border-slate-200 dark:border-slate-700"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div className="max-h-80 overflow-y-auto space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          {assistantMessages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-3 text-xs leading-relaxed ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.sender === 'assistant' && (
                <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`max-w-[80%] p-3 rounded-2xl ${
                  msg.sender === 'user'
                    ? 'bg-teal-600 text-white rounded-tr-none'
                    : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-tl-none border border-slate-200 dark:border-slate-800 shadow-xs'
                }`}
              >
                {msg.sender === 'user' ? (
                  <p className="whitespace-pre-line">{msg.text}</p>
                ) : (
                  renderFormattedText(msg.text)
                )}
              </div>
              {msg.sender === 'user' && (
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}

          {assistantLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
              Computing real database aggregations...
            </div>
          )}
        </div>

        {/* Input box */}
        <form onSubmit={handleAssistantSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Ask about MRR, renewals, high-risk accounts, or overdue payments..."
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            disabled={assistantLoading}
            className="flex-1 px-4 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <Button type="submit" variant="primary" disabled={assistantLoading || !queryInput.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
};
