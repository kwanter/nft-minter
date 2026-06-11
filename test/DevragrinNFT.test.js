const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DevragrinNFT", function () {
  let nft;
  let owner, user1, user2;
  const HIDDEN_URI = "ipfs://QmHiddenMetadata/hidden.json";

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    const NFT = await ethers.getContractFactory("DevragrinNFT");
    nft = await NFT.deploy(HIDDEN_URI);
    await nft.waitForDeployment();
  });

  describe("Deployment", function () {
    it("should set correct name and symbol", async function () {
      expect(await nft.name()).to.equal("DevragrinNFT");
      expect(await nft.symbol()).to.equal("DVRG");
    });

    it("should set owner correctly", async function () {
      expect(await nft.owner()).to.equal(owner.address);
    });

    it("should start with mint closed", async function () {
      expect(await nft.publicMintOpen()).to.equal(false);
      expect(await nft.whitelistMintOpen()).to.equal(false);
    });

    it("should not be revealed initially", async function () {
      expect(await nft.revealed()).to.equal(false);
    });
  });

  describe("Public Mint", function () {
    beforeEach(async function () {
      await nft.setMintState(true, false);
    });

    it("should mint 1 NFT", async function () {
      await nft.connect(user1).mint(1, { value: ethers.parseEther("0.01") });
      expect(await nft.balanceOf(user1.address)).to.equal(1);
      expect(await nft.ownerOf(1)).to.equal(user1.address);
    });

    it("should mint multiple NFTs", async function () {
      await nft.connect(user1).mint(3, { value: ethers.parseEther("0.03") });
      expect(await nft.balanceOf(user1.address)).to.equal(3);
    });

    it("should fail with insufficient ETH", async function () {
      await expect(
        nft.connect(user1).mint(1, { value: ethers.parseEther("0.005") })
      ).to.be.revertedWith("Insufficient ETH");
    });

    it("should fail when mint is closed", async function () {
      await nft.setMintState(false, false);
      await expect(
        nft.connect(user1).mint(1, { value: ethers.parseEther("0.01") })
      ).to.be.revertedWith("Public mint not open");
    });

    it("should fail when exceeding max per wallet", async function () {
      await nft.connect(user1).mint(5, { value: ethers.parseEther("0.05") });
      await expect(
        nft.connect(user1).mint(1, { value: ethers.parseEther("0.01") })
      ).to.be.revertedWith("Exceeds max per wallet");
    });

    it("should emit Minted event", async function () {
      await expect(
        nft.connect(user1).mint(1, { value: ethers.parseEther("0.01") })
      )
        .to.emit(nft, "Minted")
        .withArgs(user1.address, 1);
    });
  });

  describe("Whitelist Mint", function () {
    beforeEach(async function () {
      await nft.setMintState(false, true);
      await nft.setWhitelist([user1.address], true);
    });

    it("should mint for whitelisted user at lower price", async function () {
      await nft
        .connect(user1)
        .whitelistMint(1, { value: ethers.parseEther("0.005") });
      expect(await nft.balanceOf(user1.address)).to.equal(1);
    });

    it("should fail for non-whitelisted user", async function () {
      await expect(
        nft.connect(user2).whitelistMint(1, { value: ethers.parseEther("0.005") })
      ).to.be.revertedWith("Not whitelisted");
    });

    it("should fail with insufficient ETH", async function () {
      await expect(
        nft.connect(user1).whitelistMint(1, { value: ethers.parseEther("0.001") })
      ).to.be.revertedWith("Insufficient ETH");
    });
  });

  describe("Token URI & Reveal", function () {
    beforeEach(async function () {
      await nft.setMintState(true, false);
      await nft.connect(user1).mint(1, { value: ethers.parseEther("0.01") });
    });

    it("should return hidden URI before reveal", async function () {
      expect(await nft.tokenURI(1)).to.equal(HIDDEN_URI);
    });

    it("should return real URI after reveal", async function () {
      await nft.reveal("ipfs://QmRealMetadata/");
      expect(await nft.tokenURI(1)).to.equal("ipfs://QmRealMetadata/1.json");
    });

    it("should revert for non-existent token", async function () {
      await expect(nft.tokenURI(999)).to.be.reverted;
    });
  });

  describe("Owner Functions", function () {
    it("should allow owner to mint for free", async function () {
      await nft.ownerMint(user1.address, 3);
      expect(await nft.balanceOf(user1.address)).to.equal(3);
    });

    it("should allow owner to withdraw", async function () {
      await nft.setMintState(true, false);
      await nft.connect(user1).mint(2, { value: ethers.parseEther("0.02") });

      const balanceBefore = await ethers.provider.getBalance(owner.address);
      const tx = await nft.withdraw();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;
      const balanceAfter = await ethers.provider.getBalance(owner.address);

      expect(balanceAfter + gasUsed - balanceBefore).to.equal(
        ethers.parseEther("0.02")
      );
    });

    it("should not allow non-owner to withdraw", async function () {
      await expect(nft.connect(user1).withdraw()).to.be.revertedWithCustomError(
        nft,
        "OwnableUnauthorizedAccount"
      );
    });

    it("should allow owner to set prices", async function () {
      await nft.setMintPrice(ethers.parseEther("0.05"));
      expect(await nft.mintPrice()).to.equal(ethers.parseEther("0.05"));
    });
  });

  describe("Supply Cap", function () {
    it("should track total supply", async function () {
      await nft.setMintState(true, false);
      await nft.connect(user1).mint(2, { value: ethers.parseEther("0.02") });
      expect(await nft.totalSupply()).to.equal(2);
    });
  });
});
