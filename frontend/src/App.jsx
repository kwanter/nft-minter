import { useState } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseEther } from "viem";
import abi from "./DevragrinNFT.abi.json";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

export default function App() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const [quantity, setQuantity] = useState(1);

  const { data: totalSupply } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: "totalSupply",
  });

  const { data: maxSupply } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: "MAX_SUPPLY",
  });

  const { data: mintPrice } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: "mintPrice",
  });

  const { data: publicMintOpen } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: "publicMintOpen",
  });

  const { data: myBalance } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
  });

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleMint = () => {
    const price = mintPrice ? mintPrice * BigInt(quantity) : parseEther("0.01");
    writeContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: "mint",
      args: [quantity],
      value: price,
    });
  };

  return (
    <div className="container">
      <header>
        <h1>Devragrin NFT</h1>
        {isConnected ? (
          <button className="btn-secondary" onClick={() => disconnect()}>
            {address.slice(0, 6)}...{address.slice(-4)}
          </button>
        ) : (
          <button
            className="btn-secondary"
            onClick={() => connect({ connector: connectors[0] })}
          >
            Connect Wallet
          </button>
        )}
      </header>

      <main className="card">
        <div className="art-placeholder">
          <span>DVRG</span>
        </div>

        <div className="supply">
          {totalSupply !== undefined && maxSupply !== undefined
            ? `${totalSupply.toString()} / ${maxSupply.toString()} minted`
            : "Loading supply..."}
        </div>

        <div className="status">
          Mint status:{" "}
          <strong className={publicMintOpen ? "open" : "closed"}>
            {publicMintOpen ? "OPEN" : "CLOSED"}
          </strong>
        </div>

        {isConnected && (
          <div className="my-balance">
            You own: {myBalance !== undefined ? myBalance.toString() : "0"} NFT(s)
          </div>
        )}

        <div className="mint-controls">
          <div className="quantity">
            <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
              −
            </button>
            <span>{quantity}</span>
            <button onClick={() => setQuantity(Math.min(5, quantity + 1))}>
              +
            </button>
          </div>

          <button
            className="btn-primary"
            disabled={!isConnected || !publicMintOpen || isPending || isConfirming}
            onClick={handleMint}
          >
            {isPending
              ? "Confirm in wallet..."
              : isConfirming
              ? "Minting..."
              : `Mint ${quantity}`}
          </button>
        </div>

        {isSuccess && (
          <div className="success">Minted successfully! Tx: {hash}</div>
        )}
        {error && (
          <div className="error">{error.shortMessage || error.message}</div>
        )}
      </main>

      <footer>
        <p>
          Contract:{" "}
          <a
            href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
          >
            {CONTRACT_ADDRESS}
          </a>
        </p>
        <p>Built by devragrin · Sepolia testnet</p>
      </footer>
    </div>
  );
}
