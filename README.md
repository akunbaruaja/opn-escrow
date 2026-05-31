# OPN Escrow

Simple escrow contract for OPN Chain. Buyer deposits, seller delivers, funds release or refund. That's it.

## How it works

1. Buyer creates a deal with a seller address + deposits OPN
2. Seller does their thing (off-chain)
3. Buyer releases funds to seller OR refunds to themselves

No middlemen, no oracles, no governance. ~90 lines of Solidity.

## Setup

```bash
npm install
cp .env.example .env
# edit .env, add your private key

npx hardhat test
npx hardhat run scripts/deploy.js --network opnTestnet
```

## Contract

- `createDeal(seller)` — create + fund in one tx
- `release(dealId)` — send funds to seller
- `refund(dealId)` — send funds back to buyer

Built on OPN Testnet (Chain ID 984).
