import { ethers } from "ethers";

// EduToken contract address on Sepolia
export const TOKEN_ADDRESS = "0x3773bCa23820e18578f4E6F484258c6b4A92ad91";

// TokenFaucet contract address on Sepolia
export const FAUCET_ADDRESS = "0xb75de6e88db4406b3845660135d0bb30bb23d919";

// Connect to MetaMask
export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed.");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);

  await provider.send("eth_requestAccounts", []);

  const signer = await provider.getSigner();

  return {
    provider,
    signer,
    address: await signer.getAddress(),
  };
}
// EduToken contract ABI
const TOKEN_ABI = [
  "function balanceOf(address account) view returns (uint256)",
  "function decimals() view returns (uint8)"
];

// Get the connected wallet's EDU balance
export async function getTokenBalance(provider, address) {
  const tokenContract = new ethers.Contract(
    TOKEN_ADDRESS,
    TOKEN_ABI,
    provider
  );

  const balance = await tokenContract.balanceOf(address);
  const decimals = await tokenContract.decimals();

  return ethers.formatUnits(balance, decimals);
}

// TokenFaucet contract ABI
const FAUCET_ABI = [
  "function claim() external",
  "function canClaim(address user) view returns (bool)",
  "function dripAmount() view returns (uint256)"
];

// Claim 10 EDU from the faucet
export async function claimTokens(signer) {
  const faucetContract = new ethers.Contract(
    FAUCET_ADDRESS,
    FAUCET_ABI,
    signer
  );

  const transaction = await faucetContract.claim();

  await transaction.wait();

  return transaction.hash;
}

// Check whether a wallet can claim tokens
export async function canClaimTokens(provider, address) {
  const faucetContract = new ethers.Contract(
    FAUCET_ADDRESS,
    FAUCET_ABI,
    provider
  );

  return await faucetContract.canClaim(address);
}