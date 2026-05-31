const hre = require("hardhat");

async function main() {
  require("dotenv").config();
  const pk = process.env.PRIVATE_KEY;
  if (!pk || pk === "your_private_key_here") {
    console.error("Set PRIVATE_KEY in .env first!");
    process.exit(1);
  }

  const [deployer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Deployer:", deployer.address);
  console.log("Balance:", hre.ethers.formatEther(balance), "OPN");

  if (balance < hre.ethers.parseEther("0.01")) {
    console.error("Not enough balance! Get testnet OPN first.");
    process.exit(1);
  }

  const Escrow = await hre.ethers.getContractFactory("Escrow");
  const escrow = await Escrow.deploy();
  await escrow.waitForDeployment();

  const addr = await escrow.getAddress();
  console.log("Escrow deployed to:", addr);
  console.log("Update CONTRACT_ADDR in docs/index.html with this address!");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
