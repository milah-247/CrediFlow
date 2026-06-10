import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [summary, invoicesByStatus, volumeByMonth, topProviders] = await Promise.all([
    pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE status != 'cancelled') as total_invoices,
        COALESCE(SUM(amount) FILTER (WHERE status IN ('funded','settled')), 0) as total_financed,
        COALESCE(SUM(amount) FILTER (WHERE status = 'settled'), 0) as total_settled,
        COALESCE(AVG(discount_rate) FILTER (WHERE discount_rate IS NOT NULL), 0) as avg_discount_rate,
        COUNT(*) FILTER (WHERE status = 'listed') as active_listings
      FROM invoices
    `),
    pool.query(`
      SELECT status, COUNT(*) as count, COALESCE(SUM(amount), 0) as volume
      FROM invoices
      GROUP BY status
    `),
    pool.query(`
      SELECT
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as count,
        COALESCE(SUM(amount), 0) as volume
      FROM invoices
      WHERE status IN ('funded','settled')
      GROUP BY 1
      ORDER BY 1 DESC
      LIMIT 12
    `),
    pool.query(`
      SELECT lp.name, lp.total_deployed, COUNT(s.id) as settlements
      FROM liquidity_providers lp
      LEFT JOIN settlements s ON lp.id = s.provider_id AND s.status = 'completed'
      GROUP BY lp.id
      ORDER BY lp.total_deployed DESC
      LIMIT 5
    `),
  ]);

  return NextResponse.json({
    summary: summary.rows[0],
    invoicesByStatus: invoicesByStatus.rows,
    volumeByMonth: volumeByMonth.rows.reverse(),
    topProviders: topProviders.rows,
  });
}
