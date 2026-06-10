import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const issuer = searchParams.get('issuer');

  const conditions: string[] = [];
  const values: unknown[] = [];

  if (status) { conditions.push(`status = $${values.length + 1}`); values.push(status); }
  if (issuer) { conditions.push(`issuer_address = $${values.length + 1}`); values.push(issuer); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await pool.query(
    `SELECT * FROM invoices ${where} ORDER BY created_at DESC LIMIT 100`,
    values
  );
  return NextResponse.json(result.rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { issuer_address, debtor_name, amount, currency = 'USDC', due_date, description, document_hash } = body;

  if (!issuer_address || !debtor_name || !amount || !due_date) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const result = await pool.query(
    `INSERT INTO invoices (issuer_address, debtor_name, amount, currency, due_date, description, document_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [issuer_address, debtor_name, Number(amount), currency, due_date, description, document_hash]
  );
  return NextResponse.json(result.rows[0], { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { id, status } = body;
  if (!id || !status) return NextResponse.json({ error: 'id and status required' }, { status: 400 });
  const result = await pool.query(
    `UPDATE invoices SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [status, id]
  );
  if (!result.rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(result.rows[0]);
}
