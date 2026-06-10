import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  const result = await pool.query(
    `SELECT * FROM liquidity_providers WHERE status = 'active' ORDER BY available_capital DESC`
  );
  return NextResponse.json(result.rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { stellar_address, name, available_capital, risk_appetite = 'medium' } = body;

  if (!stellar_address || !name || !available_capital) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Basic Stellar address validation
  if (!/^G[A-Z2-7]{55}$/.test(stellar_address)) {
    return NextResponse.json({ error: 'Invalid Stellar address' }, { status: 400 });
  }

  const result = await pool.query(
    `INSERT INTO liquidity_providers (stellar_address, name, available_capital, risk_appetite)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (stellar_address) DO UPDATE SET name = $2, available_capital = $3, risk_appetite = $4
     RETURNING *`,
    [stellar_address, name, Number(available_capital), risk_appetite]
  );
  return NextResponse.json(result.rows[0], { status: 201 });
}
