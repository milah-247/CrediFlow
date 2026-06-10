export type InvoiceStatus = 'pending' | 'listed' | 'funded' | 'settled' | 'defaulted' | 'cancelled';
export type BidStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn';
export type SettlementStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type RiskAppetite = 'low' | 'medium' | 'high';

export interface Invoice {
  id: string;
  issuer_address: string;
  debtor_name: string;
  amount: number;
  currency: string;
  due_date: string;
  description?: string;
  document_hash?: string;
  status: InvoiceStatus;
  discount_rate?: number;
  contract_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Bid {
  id: string;
  invoice_id: string;
  provider_id: string;
  amount: number;
  discount_rate: number;
  status: BidStatus;
  created_at: string;
}

export interface LiquidityProvider {
  id: string;
  stellar_address: string;
  name: string;
  available_capital: number;
  total_deployed: number;
  risk_appetite: RiskAppetite;
  status: string;
  created_at: string;
}

export interface Settlement {
  id: string;
  invoice_id: string;
  provider_id: string;
  principal: number;
  fee: number;
  stellar_tx_hash?: string;
  contract_id?: string;
  status: SettlementStatus;
  settled_at?: string;
  created_at: string;
}
