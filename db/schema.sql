-- CrediFlow PostgreSQL Schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE liquidity_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stellar_address VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  available_capital DECIMAL(18,7) NOT NULL DEFAULT 0,
  total_deployed DECIMAL(18,7) NOT NULL DEFAULT 0,
  risk_appetite VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (risk_appetite IN ('low','medium','high')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer_address VARCHAR(64) NOT NULL,
  debtor_name VARCHAR(255) NOT NULL,
  amount DECIMAL(18,7) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'USDC',
  due_date DATE NOT NULL,
  description TEXT,
  document_hash VARCHAR(128),
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','listed','funded','settled','defaulted','cancelled')),
  discount_rate DECIMAL(5,4),
  contract_id VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES liquidity_providers(id),
  amount DECIMAL(18,7) NOT NULL,
  discount_rate DECIMAL(5,4) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected','withdrawn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id),
  provider_id UUID NOT NULL REFERENCES liquidity_providers(id),
  principal DECIMAL(18,7) NOT NULL,
  fee DECIMAL(18,7) NOT NULL,
  stellar_tx_hash VARCHAR(128),
  contract_id VARCHAR(128),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','failed')),
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invoices_issuer ON invoices(issuer_address);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_bids_invoice ON bids(invoice_id);
CREATE INDEX idx_settlements_invoice ON settlements(invoice_id);
