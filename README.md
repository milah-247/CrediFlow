# CrediFlow

**Decentralized invoice credit marketplace enabling fast business financing on Stellar.**

CrediFlow connects small businesses holding unpaid invoices with investors looking to fund them — powered by Soroban smart contracts on the Stellar network. Businesses get fast liquidity by selling invoices at a discount; investors earn yield by purchasing them.

---
## Screenshot

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/3d40ab40-f37f-44f3-9e2c-a432efd98e90" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/899446d3-98dd-4d25-872b-93054dcf20ff" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/af8a7204-6df1-4a53-8959-3583d52226f1" />





https://creditflow-unlock.lovable.app/

## How It Works

1. **Submit an Invoice** — A business uploads an unpaid invoice (amount, due date, debtor details) to the marketplace.
2. **Get Verified** — The invoice is tokenized and listed on-chain via a Soroban smart contract.
3. **Get Funded** — Investors browse the marketplace and fund invoices at a discount, receiving the full invoice value when it is paid.
4. **Settlement** — When the debtor pays the invoice, funds are automatically distributed to the investor (principal + yield) via the smart contract.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Charts | Recharts |
| Icons | Lucide React |
| Blockchain | Stellar SDK, Soroban Smart Contracts (Rust) |
| Database | PostgreSQL (`pg`) |
| Linting | ESLint |

---

## Project Structure

```
CrediFlow/
├── contracts/
│   └── invoice-financing/   ← Soroban smart contract (Rust)
├── db/                       ← Database schema and migrations
├── public/                   ← Static assets
├── src/                       ← Next.js application source
├── next.config.ts
├── package.json
├── tsconfig.json
└── tailwind config (postcss.config.mjs)
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- PostgreSQL database
- Rust + Soroban CLI (for smart contract development)

### 1. Clone the repository

```bash
git clone https://github.com/Credi-flow/CrediFlow.git
cd CrediFlow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/crediflow
STELLAR_NETWORK=testnet
STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_CONTRACT_ID=<your_deployed_contract_id>
```

### 4. Set up the database

Run the schema/migrations found in the `db/` directory against your PostgreSQL instance.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Smart Contract (Soroban)

The invoice financing contract lives in `contracts/invoice-financing/`. It handles:

- Invoice tokenization
- Escrow of investor funds
- Automatic settlement on invoice payment
- Yield distribution to investors

### Build & Deploy

```bash
cd contracts/invoice-financing
soroban contract build
soroban contract deploy --network testnet
```

Update `SOROBAN_CONTRACT_ID` in your `.env.local` with the deployed contract address.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

---

## Roadmap

- [ ] Invoice submission and verification flow
- [ ] Investor marketplace and bidding
- [ ] Wallet connection (Freighter / Stellar wallets)
- [ ] On-chain settlement automation
- [ ] Risk scoring for invoices
- [ ] Analytics dashboard for investors and businesses

---

## Contributing

Contributions are welcome. Please open an issue to discuss any major changes before submitting a pull request.

---

## License

This project is currently unlicensed. Add a license file to define usage terms.

---

*Built on [Stellar](https://stellar.org) — fast, low-cost financial infrastructure.*
