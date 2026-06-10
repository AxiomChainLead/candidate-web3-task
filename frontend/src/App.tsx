import { useMemo, useState } from "react";
import { BrowserProvider, Contract, formatEther, keccak256, parseEther, toUtf8Bytes } from "ethers";
import { defaultDeployment, mockUsdAbi, vaultAbi } from "./contracts";
import localDeployment from "./generated/deployment.json";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Unknown error";
}

export default function App() {
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState<number | null>(null);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("10");
  const [secret, setSecret] = useState("demo-secret");
  const [deadlineMinutes, setDeadlineMinutes] = useState("30");
  const [transferId, setTransferId] = useState("1");
  const [claimSecret, setClaimSecret] = useState("demo-secret");
  const [balance, setBalance] = useState("0");
  const [status, setStatus] = useState("Connect a wallet to start the local transfer test.");
  const [isBusy, setIsBusy] = useState(false);

  const deployment = useMemo(() => localDeployment, []);
  const hasDeployment = deployment.tokenAddress !== defaultDeployment.tokenAddress && deployment.vaultAddress !== defaultDeployment.vaultAddress;

  async function getSigner() {
    if (!window.ethereum) throw new Error("No injected wallet found. Please install MetaMask or a similar EVM wallet.");
    const provider = new BrowserProvider(window.ethereum);
    return provider.getSigner();
  }

  async function connectWallet() {
    setIsBusy(true);
    try {
      if (!window.ethereum) throw new Error("MetaMask or another injected wallet is required.");
      await window.ethereum.request({ method: "eth_requestAccounts" });
      const signer = await getSigner();
      const provider = signer.provider;
      const network = await provider.getNetwork();
      const address = await signer.getAddress();
      setAccount(address);
      setChainId(Number(network.chainId));
      setStatus("Wallet connected. Make sure you are using the local Hardhat network, chain ID 31337.");
      await refreshBalance(address);
    } catch (error) {
      setStatus(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  }

  async function refreshBalance(address = account) {
    if (!address || !hasDeployment) return;
    const signer = await getSigner();
    const token = new Contract(deployment.tokenAddress, mockUsdAbi, signer);
    const rawBalance = await token.balanceOf(address);
    setBalance(formatEther(rawBalance));
  }

  async function claimFaucet() {
    await runAction(async () => {
      const signer = await getSigner();
      const token = new Contract(deployment.tokenAddress, mockUsdAbi, signer);
      const tx = await token.faucet();
      setStatus("Faucet transaction submitted. Waiting for confirmation...");
      await tx.wait();
      await refreshBalance();
      setStatus("Faucet claim confirmed. You now have local virtual mUSD tokens.");
    });
  }

  async function createProtectedTransfer() {
    await runAction(async () => {
      const signer = await getSigner();
      const token = new Contract(deployment.tokenAddress, mockUsdAbi, signer);
      const vault = new Contract(deployment.vaultAddress, vaultAbi, signer);
      const parsedAmount = parseEther(amount || "0");
      const secretHash = keccak256(toUtf8Bytes(secret));
      const deadline = Math.floor(Date.now() / 1000) + Number(deadlineMinutes || "0") * 60;

      setStatus("Approving token spend...");
      const approveTx = await token.approve(deployment.vaultAddress, parsedAmount);
      await approveTx.wait();

      setStatus("Creating protected transfer...");
      const transferTx = await vault.createTransfer(recipient, deployment.tokenAddress, parsedAmount, secretHash, deadline);
      await transferTx.wait();
      await refreshBalance();
      setStatus("Protected transfer submitted. Use the emitted event or tests to confirm the new transfer ID.");
    });
  }

  async function claimTransfer() {
    await runAction(async () => {
      const signer = await getSigner();
      const vault = new Contract(deployment.vaultAddress, vaultAbi, signer);
      const tx = await vault.claimTransfer(BigInt(transferId), claimSecret);
      setStatus("Claim transaction submitted. Waiting for confirmation...");
      await tx.wait();
      await refreshBalance();
      setStatus("Transfer claimed successfully.");
    });
  }

  async function refundTransfer() {
    await runAction(async () => {
      const signer = await getSigner();
      const vault = new Contract(deployment.vaultAddress, vaultAbi, signer);
      const tx = await vault.refundTransfer(BigInt(transferId));
      setStatus("Refund transaction submitted. Waiting for confirmation...");
      await tx.wait();
      await refreshBalance();
      setStatus("Transfer refunded successfully.");
    });
  }

  async function runAction(action: () => Promise<void>) {
    setIsBusy(true);
    try {
      if (!hasDeployment) throw new Error("Deploy contracts first with `npm run deploy:local`; then restart the frontend.");
      await action();
    } catch (error) {
      setStatus(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#dbeafe,_transparent_42%),linear-gradient(135deg,_#f8fafc,_#e0f2fe)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-soft backdrop-blur md:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <section className="space-y-5">
              <span className="inline-flex rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Candidate Web3 Task</span>
              <h1 className="max-w-3xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Secure virtual token transfers with Solidity and React.
              </h1>
              <p className="prose prose-2xl max-w-2xl text-lg leading-8 text-slate-600">
                Connect an EVM wallet, claim local mUSD, create a protected transfer, then claim or refund it through the vault contract.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={connectWallet}
                  disabled={isBusy}
                  className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {account ? `Connected: ${shortenAddress(account)}` : "Connect wallet"}
                </button>
                <button
                  onClick={() => refreshBalance()}
                  disabled={!account || isBusy}
                  className="rounded-2xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-800 transition hover:border-blue-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Refresh balance
                </button>
              </div>
            </section>

            <aside className="rounded-3xl bg-slate-950 p-5 text-white shadow-2xl">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <InfoCard label="Wallet" value={account ? shortenAddress(account) : "Not connected"} />
                <InfoCard label="Chain" value={chainId ? String(chainId) : "Unknown"} />
                <InfoCard label="mUSD balance" value={Number(balance).toLocaleString(undefined, { maximumFractionDigits: 4 })} />
              </div>
            </aside>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-3">
          <Panel title="1. Faucet" description="Mint local virtual mUSD to the connected wallet.">
            <button onClick={claimFaucet} disabled={!account || isBusy} className="primary-button w-full">Claim 1,000 mUSD</button>
          </Panel>

          <Panel title="2. Create transfer" description="Lock mUSD for a recipient using a secret hash and expiry time.">
            <Input label="Recipient address" value={recipient} onChange={setRecipient} placeholder="0x..." />
            <Input label="Amount" value={amount} onChange={setAmount} placeholder="10" />
            <Input label="Secret" value={secret} onChange={setSecret} placeholder="shared secret" />
            <Input label="Expiry in minutes" value={deadlineMinutes} onChange={setDeadlineMinutes} placeholder="30" />
            <button onClick={createProtectedTransfer} disabled={!account || isBusy} className="primary-button w-full">Create protected transfer</button>
          </Panel>

          <Panel title="3. Claim or refund" description="Use a transfer ID to claim with the secret or refund after expiry.">
            <Input label="Transfer ID" value={transferId} onChange={setTransferId} placeholder="1" />
            <Input label="Claim secret" value={claimSecret} onChange={setClaimSecret} placeholder="shared secret" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <button onClick={claimTransfer} disabled={!account || isBusy} className="primary-button">Claim</button>
              <button onClick={refundTransfer} disabled={!account || isBusy} className="secondary-button">Refund</button>
            </div>
          </Panel>
        </section>

        <section className="rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-soft backdrop-blur md:p-8">
          <h2 className="text-2xl font-black text-slate-950">Candidate challenge</h2>
          <p className="mt-2 max-w-none text-base leading-7 text-slate-600">
            Complete the Solidity TODOs, improve the wallet flow where needed, keep the UI responsive, and submit your GitHub URL with a frontend screenshot.
          </p>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Status</p>
          <p className="mt-2 break-words text-base text-slate-800">{status}</p>
        </section>
      </div>
    </main>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
      <p className="text-sm text-slate-300">{label}</p>
      <p className="mt-1 break-all text-xl font-black">{value}</p>
    </div>
  );
}

function Panel({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <article className="flex min-h-[320px] flex-col gap-4 rounded-[2rem] border border-white/70 bg-white/90 p-5 shadow-soft backdrop-blur md:p-6">
      <div>
        <h2 className="text-2xl font-black text-slate-950">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
      </div>
      <div className="mt-auto flex flex-col gap-3">{children}</div>
    </article>
  );
}

function Input({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <label className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
      />
    </label>
  );
}
