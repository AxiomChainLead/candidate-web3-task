import { expect } from "chai";
import { ethers } from "hardhat";

const secret = "correct horse battery staple";
const secretHash = ethers.keccak256(ethers.toUtf8Bytes(secret));

async function deployFixture() {
  const [owner, sender, recipient, stranger] = await ethers.getSigners();

  const MockUSD = await ethers.getContractFactory("MockUSD");
  const token = await MockUSD.deploy();
  await token.waitForDeployment();

  const SecureTransferVault = await ethers.getContractFactory("SecureTransferVault");
  const vault = await SecureTransferVault.deploy();
  await vault.waitForDeployment();

  const amount = ethers.parseEther("50");
  await token.transfer(sender.address, ethers.parseEther("500"));
  await token.connect(sender).approve(await vault.getAddress(), amount);

  return { owner, sender, recipient, stranger, token, vault, amount };
}

describe("SecureTransferVault", () => {
  it("creates a protected transfer and moves tokens into the vault", async () => {
    const { sender, recipient, token, vault, amount } = await deployFixture();
    const deadline = BigInt((await ethers.provider.getBlock("latest"))!.timestamp + 3600);

    await expect(vault.connect(sender).createTransfer(recipient.address, await token.getAddress(), amount, secretHash, deadline))
      .to.emit(vault, "TransferCreated")
      .withArgs(1, sender.address, recipient.address, await token.getAddress(), amount, secretHash, deadline);

    expect(await token.balanceOf(await vault.getAddress())).to.equal(amount);
  });

  it("allows the recipient to claim with the right secret", async () => {
    const { sender, recipient, token, vault, amount } = await deployFixture();
    const deadline = BigInt((await ethers.provider.getBlock("latest"))!.timestamp + 3600);

    await vault.connect(sender).createTransfer(recipient.address, await token.getAddress(), amount, secretHash, deadline);

    await expect(vault.connect(recipient).claimTransfer(1, secret))
      .to.emit(vault, "TransferClaimed")
      .withArgs(1, recipient.address, secretHash);

    expect(await token.balanceOf(recipient.address)).to.equal(amount);
  });

  it("rejects claims with the wrong secret", async () => {
    const { sender, recipient, token, vault, amount } = await deployFixture();
    const deadline = BigInt((await ethers.provider.getBlock("latest"))!.timestamp + 3600);

    await vault.connect(sender).createTransfer(recipient.address, await token.getAddress(), amount, secretHash, deadline);

    await expect(vault.connect(recipient).claimTransfer(1, "wrong secret")).to.be.reverted;
  });

  it("rejects a second claim", async () => {
    const { sender, recipient, token, vault, amount } = await deployFixture();
    const deadline = BigInt((await ethers.provider.getBlock("latest"))!.timestamp + 3600);

    await vault.connect(sender).createTransfer(recipient.address, await token.getAddress(), amount, secretHash, deadline);
    await vault.connect(recipient).claimTransfer(1, secret);

    await expect(vault.connect(recipient).claimTransfer(1, secret)).to.be.reverted;
  });

  it("allows sender refund after expiry", async () => {
    const { sender, recipient, token, vault, amount } = await deployFixture();
    const deadline = BigInt((await ethers.provider.getBlock("latest"))!.timestamp + 10);

    const senderBalanceBefore = await token.balanceOf(sender.address);
    await vault.connect(sender).createTransfer(recipient.address, await token.getAddress(), amount, secretHash, deadline);

    await ethers.provider.send("evm_increaseTime", [11]);
    await ethers.provider.send("evm_mine", []);

    await expect(vault.connect(sender).refundTransfer(1)).to.emit(vault, "TransferRefunded").withArgs(1, sender.address);
    expect(await token.balanceOf(sender.address)).to.equal(senderBalanceBefore);
  });

  it("rejects refund before expiry", async () => {
    const { sender, recipient, token, vault, amount } = await deployFixture();
    const deadline = BigInt((await ethers.provider.getBlock("latest"))!.timestamp + 3600);

    await vault.connect(sender).createTransfer(recipient.address, await token.getAddress(), amount, secretHash, deadline);

    await expect(vault.connect(sender).refundTransfer(1)).to.be.reverted;
  });

  it("rejects invalid recipient and zero amount", async () => {
    const { sender, token, vault } = await deployFixture();
    const deadline = BigInt((await ethers.provider.getBlock("latest"))!.timestamp + 3600);

    await expect(vault.connect(sender).createTransfer(ethers.ZeroAddress, await token.getAddress(), 1, secretHash, deadline)).to.be.reverted;
    await expect(vault.connect(sender).createTransfer(sender.address, await token.getAddress(), 0, secretHash, deadline)).to.be.reverted;
  });
});
