import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import * as demoData from '../services/demoData';
import PageHeader from '../components/ui/PageHeader';

const Admin = () => {
  const { data: healthRes } = useQuery({
    queryKey: ['adminHealth'],
    queryFn: async () => {
      const res = await api.get('/admin/health');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: demoData.adminHealth,
    },
  });

  const health = healthRes?.data || demoData.adminHealth;

  const metrics = [
    { label: 'API latency', value: health.latency, note: 'Nominal response time' },
    { label: 'CPU utilization', value: `${health.cpuUsage}%`, note: 'Low overhead' },
    { label: 'Memory allocation', value: health.memoryUsage, note: 'Heap stable' },
    { label: 'Database pool', value: health.dbConnectivity, note: '5 active connections' },
  ];

  const auditLogs = [
    { time: '15:24:12', level: 'info', message: 'Auth session verified for billing@apexdynamics.in' },
    { time: '15:22:45', level: 'info', message: 'Invoice INV-2026-0805 settled — inventory ledger updated' },
    { time: '15:20:00', level: 'info', message: 'OCR extraction completed for raw_material_jsw_steel_purchase_july.pdf' },
    { time: '15:15:32', level: 'warn', message: 'Reorder threshold reached for STEEL-HD-001 (4 / 10 units)' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin console"
        description="System latency, resource utilization, and multi-tenant audit events."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="bg-surface border border-hairline p-5 rounded-2xl shadow-surface-light dark:shadow-none space-y-2"
          >
            <p className="text-[13px] text-ink-secondary">{m.label}</p>
            <p className="text-[24px] font-medium text-ink font-mono tabular-nums">{m.value}</p>
            <p className="text-[12px] text-positive">{m.note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-hairline">
            <h3 className="text-[15px] font-medium text-ink">System audit trail</h3>
            <span className="text-[12px] font-mono text-ink-muted">UTC+05:30</span>
          </div>

          <div className="space-y-2.5 font-mono text-[12px]">
            {auditLogs.map((log, index) => (
              <div key={index} className="flex items-baseline gap-3 py-1.5 border-b border-hairline last:border-0">
                <span className="text-ink-muted shrink-0">[{log.time}]</span>
                <span
                  className={`shrink-0 uppercase text-[11px] font-medium ${
                    log.level === 'warn' ? 'text-warning' : 'text-positive'
                  }`}
                >
                  {log.level}
                </span>
                <span className="text-ink-secondary leading-relaxed">{log.message}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-[15px] font-medium text-ink">Tenant summary</h3>
            <div className="divide-y divide-hairline">
              <div className="py-3 flex items-baseline justify-between">
                <span className="text-[13px] text-ink-secondary">Active businesses</span>
                <span className="text-[18px] font-mono font-medium text-ink tabular-nums">
                  {health.activeBusinesses}
                </span>
              </div>
              <div className="py-3 flex items-baseline justify-between">
                <span className="text-[13px] text-ink-secondary">Authorized users</span>
                <span className="text-[18px] font-mono font-medium text-ink tabular-nums">
                  {health.activeUsers}
                </span>
              </div>
              <div className="py-3 flex items-baseline justify-between">
                <span className="text-[13px] text-ink-secondary">API requests today</span>
                <span className="text-[18px] font-mono font-medium text-ink tabular-nums">
                  {health.apiCount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <p className="text-[12px] text-ink-muted pt-4 border-t border-hairline leading-relaxed">
            Access restricted to workspace administrators.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Admin;
