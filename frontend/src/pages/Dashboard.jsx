import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../services/api';
import * as demoData from '../services/demoData';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import { ArrowRight, Plus, MessageSquare } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const Dashboard = () => {
  const { theme, userProfile } = useApp();

  const { data: statsRes } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const res = await api.get('/dashboard/stats');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: demoData.getDashboardStats(),
    },
  });

  const { data: chartRes } = useQuery({
    queryKey: ['dashboardCharts'],
    queryFn: async () => {
      const res = await api.get('/dashboard/charts');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: demoData.dashboardCharts,
    },
  });

  const stats = statsRes?.data || demoData.getDashboardStats();
  const rawChartData = chartRes?.data || demoData.dashboardCharts;
  const chartData = rawChartData.map((d) => ({
    ...d,
    Net: (d.Revenue || 0) - (d.Expenses || 0),
  }));
  const businessName = userProfile?.businessId?.name || 'Apex Dynamics Manufacturing Enterprises';

  const lowStockItems = demoData.products
    .filter((p) => p.quantity <= p.minStockThreshold)
    .slice(0, 4);

  const statItems = [
    {
      label: 'Collections',
      value: `₹${(stats.totalRevenue || 0).toLocaleString('en-IN')}`,
      delta: `+${stats.revenueGrowth || 0}%`,
      compare: 'vs last month',
      positive: (stats.revenueGrowth || 0) >= 0,
      accentBar: 'border-t-2 border-t-positive',
    },
    {
      label: 'Paid invoices',
      value: String(stats.totalSales || 0),
      delta: `+${stats.salesGrowth || 0}%`,
      compare: 'vs last month',
      positive: (stats.salesGrowth || 0) >= 0,
      accentBar: 'border-t-2 border-t-info',
    },
    {
      label: 'Operating spend',
      value: `₹${(stats.totalExpenses || 0).toLocaleString('en-IN')}`,
      delta: `${stats.expensesGrowth || 0}%`,
      compare: 'vs last month',
      positive: (stats.expensesGrowth || 0) <= 0,
      accentBar: 'border-t-2 border-t-warning',
    },
    {
      label: 'Treasury reserve',
      value: '₹1,38,500',
      delta: '+₹13,500',
      compare: 'on ₹1,25,000 invested',
      positive: true,
      accentBar: 'border-t-2 border-t-accent',
    },
  ];

  const chartAccent = theme === 'dark' ? '#e07a38' : '#b85314';
  const chartPositive = theme === 'dark' ? '#4cc38a' : '#16a34a';
  const chartExpense = theme === 'dark' ? '#e5484d' : '#dc2626';
  const gridStroke = theme === 'dark' ? 'rgba(237,237,237,0.08)' : 'rgba(23,23,23,0.08)';
  const tickColor = theme === 'dark' ? '#85858b' : '#737373';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations overview"
        meta="August 2026"
        description={businessName}
        actions={
          <>
            <Link to="/chat" className="btn-secondary">
              <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
              <span>Ask assistant</span>
            </Link>
            <Link to="/invoices" className="btn-accent">
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              <span>New invoice</span>
            </Link>
          </>
        }
      />

      {/* Uniform compact stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map((item) => (
          <div
            key={item.label}
            className={`bg-surface border border-hairline ${item.accentBar} rounded-2xl p-5 shadow-surface-light dark:shadow-none space-y-3`}
          >
            <p className="text-[13px] text-ink-secondary">{item.label}</p>
            <p className="text-[28px] font-medium leading-none tracking-[-0.02em] text-ink tabular-nums">
              {item.value}
            </p>
            <p className="text-[12px] text-ink-muted tabular-nums">
              <span className={item.positive ? 'text-positive font-medium' : 'text-negative font-medium'}>
                {item.delta}
              </span>{' '}
              {item.compare}
            </p>
          </div>
        ))}
      </div>

      {/* Primary chart (2/3) + Recent ledger (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
            <div>
              <h3 className="text-[15px] font-medium text-ink">Cash flow trend</h3>
              <p className="text-[12px] text-ink-muted mt-0.5">
                Monthly collections, operating expenses, and net cash flow
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-accent shrink-0" />
                Collections
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-positive shrink-0" />
                Net cash flow
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-negative shrink-0" />
                Expenses
              </span>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="biznestRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartAccent} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={chartAccent} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="biznestNetFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartPositive} stopOpacity={0.14} />
                    <stop offset="100%" stopColor={chartPositive} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: tickColor, fontSize: 12, fontFamily: 'IBM Plex Mono' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  tick={{ fill: tickColor, fontSize: 12, fontFamily: 'IBM Plex Mono' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#19191b' : '#ffffff',
                    borderColor: theme === 'dark' ? 'rgba(237,237,237,0.12)' : 'rgba(23,23,23,0.12)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    fontFamily: 'IBM Plex Mono',
                  }}
                  formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
                />
                <Area
                  type="monotone"
                  dataKey="Revenue"
                  name="Collections"
                  stroke={chartAccent}
                  strokeWidth={2}
                  fill="url(#biznestRevenueFill)"
                />
                <Area
                  type="monotone"
                  dataKey="Net"
                  name="Net cash flow"
                  stroke={chartPositive}
                  strokeWidth={2}
                  fill="url(#biznestNetFill)"
                />
                <Area
                  type="monotone"
                  dataKey="Expenses"
                  name="Expenses"
                  stroke={chartExpense}
                  strokeWidth={1.75}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Narrow Recent Ledger */}
        <div className="bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-medium text-ink">Recent activity</h3>
              <Link
                to="/finance"
                className="text-[12px] text-accent hover:underline transition-colors"
              >
                View ledger
              </Link>
            </div>

            <div className="divide-y divide-hairline">
              {stats?.recentActivities?.map((activity) => {
                const amountColor = activity.amount?.startsWith('+')
                  ? 'text-positive'
                  : activity.amount?.startsWith('-')
                  ? 'text-negative'
                  : activity.type === 'Stock'
                  ? 'text-warning'
                  : 'text-info';
                return (
                  <div key={activity.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] text-ink leading-snug truncate">{activity.message}</p>
                      <p className="text-[12px] text-ink-muted mt-0.5">{activity.time}</p>
                    </div>
                    <span className={`text-[13px] font-mono font-medium tabular-nums shrink-0 ${amountColor}`}>
                      {activity.amount}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            to="/invoices"
            className="mt-4 pt-4 border-t border-hairline flex items-center justify-between text-[13px] text-ink-secondary hover:text-ink transition-colors"
          >
            <span>Open billing ledger</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      {/* Stock watch & operational notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low stock watch */}
        <div className="bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-medium text-ink">Low stock watch</h3>
              <span className="text-[12px] font-mono text-warning tabular-nums">
                {stats?.lowStockCount || lowStockItems.length} items
              </span>
            </div>

            <div className="divide-y divide-hairline">
              {lowStockItems.map((item) => (
                <div key={item._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] text-ink truncate">{item.name}</p>
                    <p className="text-[11px] font-mono text-ink-muted mt-0.5">{item.sku}</p>
                  </div>
                  <span className="text-[12px] font-mono text-negative tabular-nums shrink-0">
                    {item.quantity} / {item.minStockThreshold}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/inventory"
            className="mt-4 pt-4 border-t border-hairline flex items-center justify-between text-[13px] text-ink-secondary hover:text-ink transition-colors"
          >
            <span>Review warehouse stock</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>

        {/* Operational advisories */}
        <div className="bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col justify-between">
          <div>
            <h3 className="text-[15px] font-medium text-ink mb-4">Advisory notes</h3>
            <div className="space-y-3">
              {stats?.aiInsights?.map((insight) => (
                <div
                  key={insight.id}
                  className={`p-3.5 rounded-xl bg-canvas border border-hairline border-l-2 ${
                    insight.type === 'inventory' ? 'border-l-warning' : 'border-l-info'
                  } space-y-1`}
                >
                  <p className="text-[12px] font-medium text-ink capitalize">
                    {insight.type} review
                  </p>
                  <p className="text-[13px] text-ink-secondary leading-relaxed">
                    {insight.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/chat"
            className="mt-4 pt-4 border-t border-hairline flex items-center justify-between text-[13px] text-ink-secondary hover:text-ink transition-colors"
          >
            <span>Ask a follow-up question</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>

        {/* Quiet Quick Shortcuts */}
        <div className="bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col justify-between">
          <div>
            <h3 className="text-[15px] font-medium text-ink mb-4">Shortcuts</h3>
            <div className="divide-y divide-hairline">
              {[
                { label: 'Create GST tax invoice', meta: 'Billing', to: '/invoices' },
                { label: 'Add warehouse SKU', meta: 'Inventory', to: '/inventory' },
                { label: 'Upload vendor bill for OCR', meta: 'Documents', to: '/documents' },
                { label: 'Check MSME subsidy match', meta: 'Schemes', to: '/schemes' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="py-3 flex items-center justify-between gap-3 text-[13px] text-ink hover:text-accent transition-colors"
                >
                  <span>{link.label}</span>
                  <span className="text-[12px] font-mono text-ink-muted">{link.meta}</span>
                </Link>
              ))}
            </div>
          </div>

          <Link
            to="/wealth"
            className="mt-4 pt-4 border-t border-hairline flex items-center justify-between text-[13px] text-ink-secondary hover:text-ink transition-colors"
          >
            <span>Open treasury planner</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
