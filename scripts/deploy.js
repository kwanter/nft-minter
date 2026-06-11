const hre = require("hardhat");

async function main() {
  const HIDDEN_URI = "ipfs://QmHiddenMetadata/hidden.json";

  console.log("Deploying DevragrinNFT...");
  const NFT = await hre.ethers.getContractFactory("DevragrinNFT");
  const nft = await NFT.deploy(HIDDEN_URI);
  await nft.waitForDeployment();

  const address = await nft.getAddress();
  console.log(`DevragrinNFT deployed to: ${address}`);
  console.log(`Hidden metadata URI: ${HIDDEN_URI}`);
  console.log(`Network: ${hre.network.name}`);

  // Verify on Etherscan if on Sepolia
  if (hre.network.name === "sepolia") {
    console.log("Waiting 30s for Etherscan indexing...");
    await new Promise((r) => setTimeout(r, 30000));
    try {
      await hre.run("verify:verify", {
        address: address,
        constructorArguments: [HIDDEN_URI],
      });
      console.log("Contract verified on Etherscan!");
    } catch (e) {
      console.log("Verification failed:", e.message);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
