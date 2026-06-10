#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env, String, Symbol,
};

#[contracttype]
#[derive(Clone)]
pub struct InvoiceRecord {
    pub issuer: Address,
    pub amount: i128,
    pub discount_rate: u32, // basis points, e.g. 500 = 5%
    pub status: Symbol,
    pub funded_by: Option<Address>,
}

const PENDING: Symbol = symbol_short!("PENDING");
const FUNDED: Symbol = symbol_short!("FUNDED");
const SETTLED: Symbol = symbol_short!("SETTLED");

#[contract]
pub struct InvoiceFinancing;

#[contractimpl]
impl InvoiceFinancing {
    /// Register an invoice on-chain
    pub fn register(
        env: Env,
        invoice_id: String,
        issuer: Address,
        amount: i128,
        discount_rate: u32,
    ) {
        issuer.require_auth();

        let record = InvoiceRecord {
            issuer,
            amount,
            discount_rate,
            status: PENDING,
            funded_by: None,
        };
        env.storage().persistent().set(&invoice_id, &record);
        env.events().publish((symbol_short!("register"),), (invoice_id, amount));
    }

    /// Fund an invoice (called by liquidity provider)
    pub fn fund(env: Env, invoice_id: String, provider: Address) {
        provider.require_auth();

        let mut record: InvoiceRecord = env
            .storage()
            .persistent()
            .get(&invoice_id)
            .expect("invoice not found");

        assert!(record.status == PENDING, "invoice not in pending state");

        record.status = FUNDED;
        record.funded_by = Some(provider.clone());
        env.storage().persistent().set(&invoice_id, &record);
        env.events().publish((symbol_short!("fund"),), (invoice_id, provider));
    }

    /// Mark invoice as settled (called by platform after USDC transfer)
    pub fn settle(env: Env, invoice_id: String, platform: Address) {
        platform.require_auth();

        let mut record: InvoiceRecord = env
            .storage()
            .persistent()
            .get(&invoice_id)
            .expect("invoice not found");

        assert!(record.status == FUNDED, "invoice must be funded to settle");

        record.status = SETTLED;
        env.storage().persistent().set(&invoice_id, &record);
        env.events().publish((symbol_short!("settle"),), invoice_id);
    }

    /// Read invoice record
    pub fn get_invoice(env: Env, invoice_id: String) -> InvoiceRecord {
        env.storage()
            .persistent()
            .get(&invoice_id)
            .expect("invoice not found")
    }

    /// Calculate payout amount after discount
    pub fn calc_payout(env: Env, invoice_id: String) -> i128 {
        let record: InvoiceRecord = env
            .storage()
            .persistent()
            .get(&invoice_id)
            .expect("invoice not found");
        record.amount * (10_000 - record.discount_rate as i128) / 10_000
    }
}
