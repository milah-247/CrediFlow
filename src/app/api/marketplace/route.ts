import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET /api/marketplace?invoice_id=xxx - list bids for an invoice
// GET /api/marketplace - list all listed invoices with bid counts
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const invoiceId = searchParams.get('invoice_id');

  if (invoiceId) {
    const result = await pool.query(
      `SELECT b.*, lp.name as provider_name, lp.stellar_address as provider_address
       FROM bids b
       JOIN liquidity_providers lp ON b.provider_id = lp.id
       WHERE b.invoice_id = $1
       ORDER BY b.discount_rate ASC`,
      [invoiceId]
    );
    return NextResponse.json(result.rows);
  }

  // Return marketplace: listed invoices with best bid
  const result = await pool.query(`
    SELECT i.*,
      COUNT(b.id) as bid_count,
      MIN(b.discount_rate) as best_rate
    FROM invoices i
    LEFT JOIN bids b ON i.id = b.invoice_id AND b.status = 'pending'
    WHERE i.status = 'listed'
    GROUP BY i.id
    ORDER BY i.created_at DESC
    LIMIT 50
  `);
  return NextResponse.json(result.rows);
}

// POST /api/marketplace - place a bid
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { invoice_id, provider_id, amount, discount_rate } = body;

  if (!invoice_id || !provider_id || !amount || discount_rate === undefined) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Verify invoice is listed
  const invoice = await pool.query(`SELECT status FROM invoices WHERE id = $1`, [invoice_id]);
  if (!invoice.rows[0] || invoice.rows[0].status !== 'listed') {
    return NextResponse.json({ error: 'Invoice not available for bidding' }, { status: 400 });
  }

  const result = await pool.query(
    `INSERT INTO bids (invoice_id, provider_id, amount, discount_rate)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [invoice_id, provider_id, Number(amount), Number(discount_rate)]
  );
  return NextResponse.json(result.rows[0], { status: 201 });
}

// PATCH /api/marketplace - accept a bid
export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { bid_id } = body;

  if (!bid_id) return NextResponse.json({ error: 'bid_id required' }, { status: 400 });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const bid = await client.query(`SELECT * FROM bids WHERE id = $1 FOR UPDATE`, [bid_id]);
    if (!bid.rows[0]) return NextResponse.json({ error: 'Bid not found' }, { status: 404 });

    const { invoice_id, discount_rate } = bid.rows[0];

    // Accept this bid, reject others
    await client.query(`UPDATE bids SET status = 'accepted' WHERE id = $1`, [bid_id]);
    await client.query(
      `UPDATE bids SET status = 'rejected' WHERE invoice_id = $1 AND id != $2`,
      [invoice_id, bid_id]
    );
    await client.query(
      `UPDATE invoices SET status = 'funded', discount_rate = $1, updated_at = NOW() WHERE id = $2`,
      [discount_rate, invoice_id]
    );

    await client.query('COMMIT');
    return NextResponse.json({ success: true });
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
