import {
  Horizon,
  Keypair,
  Asset,
  TransactionBuilder,
  Operation,
  Networks,
  Contract,
  nativeToScVal,
  scValToNative,
  rpc as SorobanRpc,
  xdr,
} from '@stellar/stellar-sdk';

const NETWORK = process.env.STELLAR_NETWORK === 'mainnet' ? Networks.PUBLIC : Networks.TESTNET;
const HORIZON_URL = process.env.HORIZON_URL ?? 'https://horizon-testnet.stellar.org';
const RPC_URL = process.env.SOROBAN_RPC_URL ?? 'https://soroban-testnet.stellar.org';

// USDC asset on testnet (Circle's testnet USDC)
const USDC = new Asset(
  'USDC',
  process.env.USDC_ISSUER ?? 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5'
);

export const horizon = new Horizon.Server(HORIZON_URL);
export const rpc = new SorobanRpc.Server(RPC_URL);

export async function sendUSDC(
  sourceSecret: string,
  destination: string,
  amount: string
): Promise<string> {
  const sourceKeypair = Keypair.fromSecret(sourceSecret);
  const sourceAccount = await horizon.loadAccount(sourceKeypair.publicKey());

  const tx = new TransactionBuilder(sourceAccount, {
    fee: '100',
    networkPassphrase: NETWORK,
  })
    .addOperation(
      Operation.payment({
        destination,
        asset: USDC,
        amount,
      })
    )
    .setTimeout(30)
    .build();

  tx.sign(sourceKeypair);
  const result = await horizon.submitTransaction(tx);
  return result.hash;
}

export async function invokeContract(
  sourceSecret: string,
  contractId: string,
  method: string,
  args: xdr.ScVal[]
): Promise<unknown> {
  const sourceKeypair = Keypair.fromSecret(sourceSecret);
  const sourceAccount = await rpc.getAccount(sourceKeypair.publicKey());
  const contract = new Contract(contractId);

  const tx = new TransactionBuilder(sourceAccount, {
    fee: '1000000',
    networkPassphrase: NETWORK,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const prepared = await rpc.prepareTransaction(tx);
  prepared.sign(sourceKeypair);

  const response = await rpc.sendTransaction(prepared);
  if (response.status === 'ERROR') throw new Error(`Contract call failed: ${response.errorResult}`);

  // Poll for result
  let result;
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    result = await rpc.getTransaction(response.hash);
    if (result.status !== 'NOT_FOUND') break;
  }

  if (result?.status === 'SUCCESS' && result.returnValue) {
    return scValToNative(result.returnValue);
  }
  throw new Error('Transaction did not complete');
}

export function buildInvoiceArgs(invoiceId: string, amount: number, discountRate: number) {
  return [
    nativeToScVal(invoiceId, { type: 'string' }),
    nativeToScVal(Math.round(amount * 1e7), { type: 'i128' }),
    nativeToScVal(Math.round(discountRate * 10000), { type: 'u32' }),
  ];
}
