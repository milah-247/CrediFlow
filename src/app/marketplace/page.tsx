'use client';

import { useEffect, useState } from 'react';
import { Card, Badge, Button } from '@/components/ui';

interface MarketItem {
  id: string;
  debtor_name: string;
  amount: number;
  currency: string;
  due_date: string;
  status: string;
  bid_count: number;
  best_rate: number | null;
}

interface BidForm { invoice_id: string; provider_id: string; amount: string; discount_rate: string; }

export default function MarketplacePage() {
  const [items, setItems] = useState<MarketItem[]>([]);
  const [bidForm, setBidForm] = useState<BidForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () =>
    fetch('/api/marketplace')
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const placeBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidForm) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/marketplace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...bidForm,
          amount: Number(bidForm.amount),
          discount_rate: Number(bidForm.discount_rate) / 100,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg('Bid placed successfully!');
      setBidForm(null);
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Error placing bid');
    } finally {
      setSubmitting(false);
    }
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  const daysUntil = (d: string) =>
    Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Invoice Marketplace</h1>
      {msg && <p className="text-sm text-green-600 bg-green-50 px-4 py-2 rounded-lg">{msg}</p>}

      {loading ? (
        <p className="text-gray-500">Loading marketplace...</p>
      ) : items.length === 0 ? (
        <Card><p className="text-center text-gray-400 py-8">No invoices listed. Create one to get started.</p></Card>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold">{item.debtor_name}</span>
                  <Badge status={item.status} />
                </div>
                <div className="text-2xl font-bold text-indigo-600">{fmt(item.amount)}</div>
                <div className="text-sm text-gray-500 mt-1">
                  Due in {daysUntil(item.due_date)} days ·{' '}
                  {item.bid_count} bid(s)
                  {item.best_rate != null && ` · Best rate: ${(item.best_rate * 100).toFixed(2)}%`}
                </div>
              </div>
              <Button
                onClick={() =>
                  setBidForm({ invoice_id: item.id, provider_id: '', amount: String(item.amount), discount_rate: '' })
                }
              >
                Place Bid
              </Button>
            </Card>
          ))}
        </div>
      )}

      {bidForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Place Bid</h2>
            <form onSubmit={placeBid} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Your Provider ID</label>
                <input required className="w-full border rounded-lg px-3 py-2 text-sm" value={bidForm.provider_id}
                  onChange={(e) => setBidForm((f) => f && ({ ...f, provider_id: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Bid Amount (USDC)</label>
                <input type="number" required min="1" step="0.01" className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={bidForm.amount} onChange={(e) => setBidForm((f) => f && ({ ...f, amount: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Discount Rate (%)</label>
                <input type="number" required min="0.1" max="20" step="0.1" className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={bidForm.discount_rate} onChange={(e) => setBidForm((f) => f && ({ ...f, discount_rate: e.target.value }))} />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Bid'}</Button>
                <Button variant="secondary" type="button" onClick={() => setBidForm(null)}>Cancel</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
