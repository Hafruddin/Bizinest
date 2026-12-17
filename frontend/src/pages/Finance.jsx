import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import * as demoData from '../services/demoData';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { IndianRupee, Plus, Loader2, TrendingUp } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const Finance = () => {
  const queryClient = useQueryClient();
  const { theme, showToast } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAIInsights, setShowAIInsights] = useState(false);

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Others');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [formMsg, setFormMsg] = useState('');

  const { data: txRes, isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const res = await api.get('/finance/transactions');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: demoData.getTransactions(),
    },
  });

  const {
    data: insightsRes,
    isLoading: insightsLoading,
    refetch: fetchInsights,
  } = useQuery({
    queryKey: ['financeInsights'],
    queryFn: async () => {
      const res = await api.get('/finance/insights');
      return res.data;
    },
    enabled: false,
    initialData: {
      status: 'success',
      data: demoData.financeInsights,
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

  const transactions = Array.isArray(txRes) ? txRes : txRes?.data || [];
  const chartData = Array.isArray(chartRes) ? chartRes : chartRes?.data || [];

  const createMutation = useMutation({
    mutationFn: async (expData) => api.post('/finance/expenses', expData),
    onSuccess: () => {
      queryClient.invalidateQueries(['transactions']);
      queryClient.invalidateQueries(['dashboardStats']);
      queryClient.invalidateQueries(['dashboardCharts']);
      showToast('Expense logged in ledger', 'success');
      setShowAddForm(false);
      setAmount('');
      setCategory('Others');
      setDate('');
      setDescription('');
      setFormMsg('');
    },
    onError: (err) => {
      const errMsg = err.response?.data?.message || 'Failed to log expense.';
      setFormMsg(errMsg);
      showToast(errMsg, 'error');
    },
  });

  const totalIncomes = transactions
    .filter((t) => t.type === 'Income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalIncomes - totalExpenses;

  const chartAccent = theme === 'dark' ? '#e07a38' : '#b85314';
  const chartInfo = theme === 'dark' ? '#5b8def' : '#2563eb';
  const gridStroke = theme === 'dark' ? 'rgba(237,237,237,0.08)' : 'rgba(23,23,23,0.08)';
  const tickColor = theme === 'dark' ? '#85858b' : '#737373';

  const insightsList = Array.isArray(insightsRes?.data) ? insightsRes.data : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance ledger"
        meta={`${transactions.length} entries`}
        description="Track sales receipts, categorize operational expenses, and review monthly margins."
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setShowAIInsights(true);
                fetchInsights();
              }}
              className="btn-secondary"
            >
              <TrendingUp className="h-4 w-4" strokeWidth={1.5} />
              <span>Cash flow audit</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="btn-accent"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              <span>Log expense</span>
            </button>
          </>
        }
      />

      {/* Uniform KPI row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface border border-hairline border-t-2 border-t-positive rounded-2xl p-5 shadow-surface-light dark:shadow-none space-y-2">
          <p className="text-[13px] text-ink-secondary">Sales income</p>
          <p className="text-[28px] font-medium leading-none tracking-[-0.02em] text-positive tabular-nums">
            ₹{totalIncomes.toLocaleString('en-IN')}
          </p>
          <p className="text-[12px] text-ink-muted">Settled invoices</p>
        </div>

        <div className="bg-surface border border-hairline border-t-2 border-t-negative rounded-2xl p-5 shadow-surface-light dark:shadow-none space-y-2">
          <p className="text-[13px] text-ink-secondary">Operating expense</p>
          <p className="text-[28px] font-medium leading-none tracking-[-0.02em] text-ink tabular-nums">
            ₹{totalExpenses.toLocaleString('en-IN')}
          </p>
          <p className="text-[12px] text-ink-muted">Payroll, rent, inventory & utilities</p>
        </div>

        <div className="bg-surface border border-hairline border-t-2 border-t-accent rounded-2xl p-5 shadow-surface-light dark:shadow-none space-y-2">
          <p className="text-[13px] text-ink-secondary">Net operating ledger</p>
          <p
            className={`text-[28px] font-medium leading-none tracking-[-0.02em] tabular-nums ${
              netProfit >= 0 ? 'text-accent' : 'text-negative'
            }`}
          >
            ₹{netProfit.toLocaleString('en-IN')}
          </p>
          <p className="text-[12px] text-ink-muted">
            {totalIncomes > 0
              ? `${Math.round((netProfit / totalIncomes) * 100)}% net margin`
              : 'No revenue logged'}
          </p>
        </div>
      </div>

      {/* Ledger + Margin chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col max-h-[65vh]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15px] font-medium text-ink">Unified ledger</h3>
            <span className="text-[12px] font-mono text-ink-muted">Chronological</span>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center flex-1 py-16 text-ink-muted gap-2">
              <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.5} />
              <p className="text-[13px]">Loading ledger...</p>
            </div>
          ) : transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1 py-16 text-center space-y-2">
              <IndianRupee className="h-8 w-8 text-ink-muted" strokeWidth={1.5} />
              <p className="text-[14px] font-medium text-ink">No entries recorded</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto divide-y divide-hairline pr-1">
              {transactions.map((tx) => (
                <div
                  key={tx._id}
                  className="py-3.5 flex justify-between items-start gap-4"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 text-[12px]">
                      <span
                        className={`font-medium ${
                          tx.type === 'Income' ? 'text-positive' : 'text-ink-secondary'
                        }`}
                      >
                        {tx.type}
                      </span>
                      <span className="text-ink-muted">·</span>
                      <span className="text-ink-muted">{tx.category}</span>
                      <span className="text-ink-muted">·</span>
                      <span className="font-mono text-ink-muted">
                        {new Date(tx.date).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <p className="text-[13px] text-ink truncate">{tx.description}</p>
                  </div>
                  <div
                    className={`font-mono font-medium text-[13px] tabular-nums shrink-0 ${
                      tx.type === 'Income' ? 'text-positive' : 'text-ink'
                    }`}
                  >
                    {tx.type === 'Income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col justify-between">
          <div>
            <h3 className="text-[15px] font-medium text-ink">Monthly comparison</h3>
            <p className="text-[12px] text-ink-muted mt-0.5 mb-6">
              Collections vs operating spend
            </p>
          </div>
          <div className="h-64 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#19191b' : '#ffffff',
                    borderColor: theme === 'dark' ? 'rgba(237,237,237,0.12)' : 'rgba(23,23,23,0.12)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    fontFamily: 'IBM Plex Mono',
                  }}
                  formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                />
                <Bar dataKey="Revenue" fill={chartAccent} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expenses" fill={chartInfo} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-between pt-4 mt-4 border-t border-hairline text-[12px] text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-accent shrink-0" />
              Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-info shrink-0" />
              Expenses
            </span>
          </div>
        </div>
      </div>

      {/* Audit Modal */}
      <Modal
        open={showAIInsights}
        onClose={() => setShowAIInsights(false)}
        title="Cash flow audit"
        maxWidth="max-w-2xl"
      >
        {insightsLoading ? (
          <div className="flex items-center justify-center py-12 gap-3 text-ink-muted text-[13px]">
            <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.5} />
            <span>Running cash flow audit...</span>
          </div>
        ) : insightsList ? (
          <div className="space-y-3">
            {insightsList.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-canvas border border-hairline space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-medium text-ink">{item.title}</p>
                  <span className="text-[12px] font-mono text-ink-muted tabular-nums">
                    Score {item.score}/100
                  </span>
                </div>
                <p className="text-[13px] text-ink-secondary leading-relaxed">{item.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="whitespace-pre-line text-[13px] text-ink-secondary leading-relaxed">
            {insightsRes?.data || 'No audit notes available.'}
          </div>
        )}
      </Modal>

      {/* Log Expense Modal */}
      <Modal
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        title="Record business expense"
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-expense-form"
              disabled={createMutation.isPending}
              className="btn-primary"
            >
              {createMutation.isPending ? 'Saving...' : 'Log expense'}
            </button>
          </>
        }
      >
        <form
          id="add-expense-form"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({ amount, category, date, description });
          }}
          className="space-y-4"
        >
          {formMsg && (
            <div className="p-3 rounded-lg bg-negative-subtle text-negative text-[13px]">
              {formMsg}
            </div>
          )}
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Amount (₹)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              min="0"
              className="field-input font-mono"
            />
          </div>
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="field-input"
            >
              <option value="Inventory">Inventory purchase</option>
              <option value="Payroll">Payroll and wages</option>
              <option value="Rent">Office or unit rent</option>
              <option value="Utilities">Utilities</option>
              <option value="Marketing">Marketing</option>
              <option value="Taxes">Taxes</option>
              <option value="Others">Others</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Payment date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="field-input"
            />
          </div>
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows="3"
              placeholder="Monthly cloud ERP subscription"
              className="field-textarea"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Finance;
