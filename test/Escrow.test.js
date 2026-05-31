const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Escrow", function () {
  let escrow, buyer, seller, stranger;
  const DEPOSIT = ethers.parseEther("1.0");

  beforeEach(async function () {
    [buyer, seller, stranger] = await ethers.getSigners();
    const Escrow = await ethers.getContractFactory("Escrow");
    escrow = await Escrow.deploy();
    await escrow.waitForDeployment();
  });

  it("creates a deal and funds it", async function () {
    const tx = await escrow.connect(buyer).createDeal(seller.address, { value: DEPOSIT });
    const receipt = await tx.wait();

    const deal = await escrow.deals(0);
    expect(deal.buyer).to.equal(buyer.address);
    expect(deal.seller).to.equal(seller.address);
    expect(deal.amount).to.equal(DEPOSIT);
    expect(deal.state).to.equal(1); // Funded
  });

  it("releases funds to seller", async function () {
    await escrow.connect(buyer).createDeal(seller.address, { value: DEPOSIT });

    const sellerBalBefore = await ethers.provider.getBalance(seller.address);
    await escrow.connect(buyer).release(0);
    const sellerBalAfter = await ethers.provider.getBalance(seller.address);

    expect(sellerBalAfter - sellerBalBefore).to.equal(DEPOSIT);

    const deal = await escrow.deals(0);
    expect(deal.state).to.equal(2); // Released
  });

  it("refunds funds to buyer", async function () {
    await escrow.connect(buyer).createDeal(seller.address, { value: DEPOSIT });

    const buyerBalBefore = await ethers.provider.getBalance(buyer.address);
    const tx = await escrow.connect(buyer).refund(0);
    const receipt = await tx.wait();
    const gasCost = receipt.gasUsed * receipt.gasPrice;
    const buyerBalAfter = await ethers.provider.getBalance(buyer.address);

    expect(buyerBalAfter + gasCost - buyerBalBefore).to.equal(DEPOSIT);

    const deal = await escrow.deals(0);
    expect(deal.state).to.equal(3); // Refunded
  });

  it("rejects release from non-buyer", async function () {
    await escrow.connect(buyer).createDeal(seller.address, { value: DEPOSIT });
    await expect(escrow.connect(stranger).release(0)).to.be.revertedWith("not buyer");
  });

  it("rejects creating deal with zero address", async function () {
    await expect(
      escrow.connect(buyer).createDeal(ethers.ZeroAddress, { value: DEPOSIT })
    ).to.be.revertedWith("zero address");
  });
});
