'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button } from '@/components/ui';

export default function NewInvoicePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    issuer_address: '',
    debtor_name: '',
    amount: '',
    due_date: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error ?? 'Failed to create invoice');
      }
      const invoice = await res.json();

      // List it on marketplace
      await fetch('/api/invoices', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: invoice.id, status: 'listed' }),
      });

      router.push('/marketplace');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const field = (name: keyof typeof form, label: string, type = 'text', extra = {}) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        required
        value={form[name]}
        onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        {...extra}
      />
    </div>
  );

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">Create Invoice</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {field('issuer_address', 'Your Stellar Address (G...)')}
          {field('debtor_name', 'Debtor / Client Name')}
          {field('amount', 'Invoice Amount (USDC)', 'number', { min: '1', step: '0.01' })}
          {field('due_date', 'Due Date', 'date')}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating...' : 'Create & List Invoice'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
