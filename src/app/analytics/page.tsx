'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { Card, StatCard } from '@/components/ui';

interface Analytics {
  summary: {
    total_invoices: number;
    total_financed: number;
    total_settled: number;
    avg_discount_rate: number;
    active_listings: number;
  };
  invoicesByStatus: { status: string; count: number; volume: number }[];
  volumeByMonth: { month: string; count: number; volume: number }[];
  topProviders: { name: string; total_deployed: number; settlements: number }[];
}

const PIE_COLORS = ['#6366f1', '#22c55e', '#a855f7', '#f59e0b', '#ef4444', '#94a3b8'];

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    fetch('/api/analytics').then((r) => r.json()).then(setData);
  }, []);

  if (!data) return <div className="text-gray-400">Loading analytics...</div>;

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact' }).format(n);

  const monthFmt = (m: string) =>
    new Date(m).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Analytics & Reporting</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Invoices" value={data.summary.total_invoices} />
        <StatCard label="Total Financed" value={fmt(data.summary.total_financed)} color="text-indigo-600" />
        <StatCard label="Total Settled" value={fmt(data.summary.total_settled)} color="text-green-600" />
        <StatCard
          label="Avg Discount Rate"
          value={`${(Number(data.summary.avg_discount_rate) * 100).toFixed(2)}%`}
          color="text-purple-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-semibold mb-4">Monthly Volume (USDC)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.volumeByMonth.map((d) => ({ ...d, month: monthFmt(d.month) }))}>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => fmt(v)} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => fmt(Number(v))} />
              <Bar dataKey="volume" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <h2 className="text-base font-semibold mb-4">Invoices by Status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data.invoicesByStatus}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, percent }: { name?: string; percent?: number }) =>
                  `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {data.invoicesByStatus.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-semibold mb-4">Top Liquidity Providers</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-2">Provider</th>
                <th className="pb-2 text-right">Total Deployed</th>
                <th className="pb-2 text-right">Settlements</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.topProviders.map((p, i) => (
                <tr key={i}>
                  <td className="py-2 font-medium">{p.name}</td>
                  <td className="py-2 text-right text-indigo-600">{fmt(Number(p.total_deployed))}</td>
                  <td className="py-2 text-right">{p.settlements}</td>
                </tr>
              ))}
              {data.topProviders.length === 0 && (
                <tr><td colSpan={3} className="py-6 text-center text-gray-400">No data yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
