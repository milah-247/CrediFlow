export const dynamic = 'force-dynamic';

import { StatCard, Card, Badge } from '@/components/ui';
import pool from '@/lib/db';

async function getDashboardData() {
  const [invoices, recentActivity] = await Promise.all([
    pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE status = 'listed') as listed,
        COUNT(*) FILTER (WHERE status = 'funded') as funded,
        COUNT(*) FILTER (WHERE status = 'settled') as settled,
        COALESCE(SUM(amount) FILTER (WHERE status IN ('funded','settled')), 0) as total_volume
      FROM invoices
    `),
    pool.query(`
      SELECT id, debtor_name, amount, currency, status, created_at
      FROM invoices ORDER BY created_at DESC LIMIT 8
    `),
  ]);
  return { stats: invoices.rows[0], activity: recentActivity.rows };
}

export default async function DashboardPage() {
  const { stats, activity } = await getDashboardData();
  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Listings" value={stats.listed} color="text-blue-600" />
        <StatCard label="Funded Invoices" value={stats.funded} color="text-purple-600" />
        <StatCard label="Settled Invoices" value={stats.settled} color="text-green-600" />
        <StatCard label="Total Volume" value={fmt(stats.total_volume)} sub="USDC financed" color="text-indigo-600" />
      </div>

      <Card>
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-2">Debtor</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {activity.map((inv) => (
                <tr key={inv.id}>
                  <td className="py-2 font-medium">{inv.debtor_name}</td>
                  <td className="py-2">{fmt(inv.amount)} {inv.currency}</td>
                  <td className="py-2"><Badge status={inv.status} /></td>
                  <td className="py-2 text-gray-500">{new Date(inv.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {activity.length === 0 && (
                <tr><td colSpan={4} className="py-6 text-center text-gray-400">No invoices yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
