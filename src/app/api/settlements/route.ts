import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { sendUSDC } from '@/lib/stellar';

const PLATFORM_FEE_RATE = 0.005; // 0.5%

export async function GET() {
  const result = await pool.query(
    `SELECT s.*, i.debtor_name, i.amount as invoice_amount, lp.name as provider_name
     FROM settlements s
     JOIN invoices i ON s.invoice_id = i.id
     JOIN liquidity_providers lp ON s.provider_id = lp.id
     ORDER BY s.created_at DESC
     LIMIT 100`
  );
  return NextResponse.json(result.rows);
}

// POST /api/settlements - initiate USDC settlement for a funded invoice
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { invoice_id } = body;

  if (!invoice_id) return NextResponse.json({ error: 'invoice_id required' }, { status: 400 });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const invoice = await client.query(
      `SELECT i.*, b.provider_id, b.discount_rate, lp.stellar_address as provider_address
       FROM invoices i
       JOIN bids b ON i.id = b.invoice_id AND b.status = 'accepted'
       JOIN liquidity_providers lp ON b.provider_id = lp.id
       WHERE i.id = $1 AND i.status = 'funded'`,
      [invoice_id]
    );

    if (!invoice.rows[0]) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'No funded invoice found' }, { status: 400 });
    }

    const inv = invoice.rows[0];
    const discountedAmount = inv.amount * (1 - inv.discount_rate);
    const fee = discountedAmount * PLATFORM_FEE_RATE;
    const principal = discountedAmount - fee;

    // Create settlement record
    const settlement = await client.query(
      `INSERT INTO settlements (invoice_id, provider_id, principal, fee, status)
       VALUES ($1, $2, $3, $4, 'pending') RETURNING *`,
      [invoice_id, inv.provider_id, principal, fee]
    );

    await client.query(
      `UPDATE invoices SET status = 'settled', updated_at = NOW() WHERE id = $1`,
      [invoice_id]
    );

    await client.query('COMMIT');

    // Execute Stellar payment if secret key is configured
    const settlementId = settlement.rows[0].id;
    if (process.env.PLATFORM_SECRET_KEY) {
      try {
        const txHash = await sendUSDC(
          process.env.PLATFORM_SECRET_KEY,
          inv.issuer_address,
          principal.toFixed(7)
        );
        await pool.query(
          `UPDATE settlements SET stellar_tx_hash = $1, status = 'completed', settled_at = NOW()
           WHERE id = $2`,
          [txHash, settlementId]
        );
        return NextResponse.json({ ...settlement.rows[0], stellar_tx_hash: txHash, status: 'completed' });
      } catch {
        await pool.query(`UPDATE settlements SET status = 'failed' WHERE id = $1`, [settlementId]);
        return NextResponse.json({ error: 'Stellar payment failed', settlement_id: settlementId }, { status: 502 });
      }
    }

    return NextResponse.json(settlement.rows[0], { status: 201 });
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
