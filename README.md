# Devragrin NFT Minter

Portfolio-grade ERC-721 NFT minter built for testnet demo and freelance bidding.

## Stack
- Solidity 0.8.24 contract compiled with Hardhat on EVM target `cancun`
- OpenZeppelin ERC721 + Enumerable + URIStorage + Ownable
- React + Vite frontend
- Wagmi + viem wallet integration
- Sepolia testnet ready

## Features
- Public mint
- Whitelist mint
- Max supply: 1000
- Max per wallet: 5
- Adjustable mint price
- Reveal / hidden metadata mode
- Owner mint
- Withdraw funds
- Wallet mint UI

## Project Structure
```text
nft-minter/
├── contracts/DevragrinNFT.sol
├── test/DevragrinNFT.test.js
├── scripts/deploy.js
├── hardhat.config.js
├── .env.example
├── frontend/
│   ├── src/App.jsx
│   ├── src/main.jsx
│   ├── src/index.css
│   ├── src/DevragrinNFT.abi.json
│   ├── .env.example
│   └── package.json
└── README.md
```

## What was actually verified
Backend:
- `npx hardhat compile` ✅
- `npx hardhat test` ✅ (21 passing)

Frontend:
- `npm run build` ✅

## Local setup
### 1. Smart contract
```bash
cd /Users/macbook/Developer/web3/nft-minter
npm install
npx hardhat compile
npx hardhat test
```

### 2. Frontend
```bash
cd /Users/macbook/Developer/web3/nft-minter/frontend
cp .env.example .env
npm install
npm run dev
```

## Deploy to Sepolia
1. Copy env file:
```bash
cd /Users/macbook/Developer/web3/nft-minter
cp .env.example .env
```

2. Fill these values:
- `SEPOLIA_RPC_URL`
- `DEPLOYER_PRIVATE_KEY`
- optional `ETHERSCAN_API_KEY`

3. Deploy:
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

4. After deploy, put deployed address into frontend env:
```bash
cd frontend
cp .env.example .env
# replace VITE_CONTRACT_ADDRESS with deployed contract address
```

5. Start frontend:
```bash
npm run dev
```

## Demo flow for clients
- Open app
- Connect MetaMask on Sepolia
- Show current minted supply
- Mint 1 NFT
- Show transaction hash
- Open contract on Sepolia Etherscan

## Suggested upgrades if you want stronger portfolio signal
- Merkle-tree whitelist instead of simple mapping
- IPFS metadata + image generation
- Admin dashboard for reveal / pricing
- Etherscan verified contract
- Testnet live deployment + hosted frontend
- Mint history gallery

## Why this is good for portfolio
This shows full web3 delivery, not just contract code:
- contract design
- tests
- deployment scripting
- wallet integration
- frontend UX
- testnet-ready setup

Built by devragrin.
