'use client';

import { useEffect, useState } from 'react';
import { Card, Badge, Button, StatCard } from '@/components/ui';
import { LiquidityProvider } from '@/types';

export default function ProvidersPage() {
  const [providers, setProviders] = useState<LiquidityProvider[]>([]);
  const [form, setForm] = useState({ stellar_address: '', name: '', available_capital: '', risk_appetite: 'medium' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () =>
    fetch('/api/providers').then((r) => r.json()).then(setProviders).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');
    try {
      const res = await fetch('/api/providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, available_capital: Number(form.available_capital) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg('Provider registered! Your ID: ' + data.id);
      setForm({ stellar_address: '', name: '', available_capital: '', risk_appetite: 'medium' });
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Error');
    } finally {
      setSubmitting(false);
    }
  };

  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  const totalCapital = providers.reduce((s, p) => s + Number(p.available_capital), 0);
  const totalDeployed = providers.reduce((s, p) => s + Number(p.total_deployed), 0);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Liquidity Provider Onboarding</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Active Providers" value={providers.length} />
        <StatCard label="Total Available" value={fmt(totalCapital)} sub="USDC" color="text-green-600" />
        <StatCard label="Total Deployed" value={fmt(totalDeployed)} sub="USDC" color="text-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-lg font-semibold mb-4">Register as LP</h2>
          {msg && <p className="text-sm text-indigo-600 bg-indigo-50 px-3 py-2 rounded mb-4">{msg}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { k: 'stellar_address', l: 'Stellar Address (G...)' },
              { k: 'name', l: 'Organization Name' },
              { k: 'available_capital', l: 'Initial Capital (USDC)', t: 'number' },
            ].map(({ k, l, t = 'text' }) => (
              <div key={k}>
                <label className="block text-sm font-medium mb-1">{l}</label>
                <input
                  type={t}
                  required
                  value={form[k as keyof typeof form]}
                  onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium mb-1">Risk Appetite</label>
              <select
                value={form.risk_appetite}
                onChange={(e) => setForm((f) => ({ ...f, risk_appetite: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Registering...' : 'Register'}
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Active Providers</h2>
          {loading ? (
            <p className="text-gray-400 text-sm">Loading...</p>
          ) : providers.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No providers yet</p>
          ) : (
            <div className="space-y-3">
              {providers.map((p) => (
                <div key={p.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium text-sm">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.stellar_address.slice(0, 8)}...{p.stellar_address.slice(-4)}</p>
                    <p className="text-xs text-gray-400">Risk: {p.risk_appetite}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-600">{fmt(Number(p.available_capital))}</p>
                    <Badge status={p.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
