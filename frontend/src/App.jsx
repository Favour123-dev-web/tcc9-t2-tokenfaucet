
import { useState } from 'react'
import './App.css'
import { connectWallet, getTokenBalance, claimTokens, canClaimTokens } from './blockchain'

function App() {
  const [walletAddress, setWalletAddress] = useState('')
  const [tokenBalance, setTokenBalance] = useState('0.00')
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState('')
  const [claiming, setClaiming] = useState(false)
const [eligibleToClaim, setEligibleToClaim] = useState(false)
const [recentActivity, setRecentActivity] = useState([])
  
async function handleConnectWallet() {
  try {
    setConnecting(true)
    setError('')

    const wallet = await connectWallet()

    setWalletAddress(wallet.address)

    const balance = await getTokenBalance(
      wallet.provider,
      wallet.address
    )

    setTokenBalance(Number(balance).toFixed(2))

    const canClaim = await canClaimTokens(
      wallet.provider,
      wallet.address
    )

    setEligibleToClaim(canClaim)

    // Retrieve previous claims from Supabase
    try {
      const response = await fetch(
        `https://edutoken-faucet-backend.onrender.com/api/claims/${wallet.address}`
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Could not retrieve claim history.')
      }

      setRecentActivity(
        result.data.map((claim) => ({
          amount: `${claim.amount} EDU`,
          transactionHash: claim.transaction_hash,
          date: new Date(claim.claimed_at).toLocaleString()
        }))
      )

    } catch (historyError) {
      console.error('History retrieval error:', historyError)
      setError('Wallet connected, but claim history could not be loaded.')
    }

  } catch (err) {
    setError(err.message || 'Wallet connection failed.')
  } finally {
    setConnecting(false)
  }
}

function handleDisconnectWallet() {
  setWalletAddress('')
  setTokenBalance('0.00')
  setEligibleToClaim(false)
  setRecentActivity([])
  setError('')
}

   
async function handleClaimTokens() {
  try {
    setClaiming(true)
    setError('')

    const wallet = await connectWallet()
    const transactionHash = await claimTokens(wallet.signer)

    // Save claim details to Supabase through our backend
    try {
      const response = await fetch('https://edutoken-faucet-backend.onrender.com/api/claims', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          wallet_address: wallet.address,
          transaction_hash: transactionHash,
          amount: 10
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Could not save claim history.')
      }
    } catch (recordError) {
      console.error('Claim history error:', recordError)
      setError('Your tokens were claimed, but claim history could not be saved.')
    }

    const balance = await getTokenBalance(
      wallet.provider,
      wallet.address
    )

    setTokenBalance(Number(balance).toFixed(2))
    setEligibleToClaim(false)

    setRecentActivity((previousActivity) => [
      {
        amount: '10 EDU',
        transactionHash,
        date: new Date().toLocaleString()
      },
      ...previousActivity
    ])

    alert(`Claim successful! Transaction: ${transactionHash}`)
  } catch (err) {
    setError(err.reason || err.message || 'Token claim failed.')
  } finally {
    setClaiming(false)
  }
}
 

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">E</div>
          <span>EduToken Faucet</span>
        </div>

        
{walletAddress ? (
  <>
    <button
      className="connect-button"
      disabled={connecting}
    >
      {`${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`}
    </button>

    <button
      className="connect-button"
      onClick={handleDisconnectWallet}
    >
      Disconnect Wallet
    </button>
  </>
) : (
  <button
    className="connect-button"
    onClick={handleConnectWallet}
    disabled={connecting}
  >
    {connecting ? 'Connecting...' : 'Connect Wallet'}
  </button>
)}
</header>

      <main className="dashboard">
        <section className="welcome">
          <p className="eyebrow">WELCOME TO EDUTOKEN</p>
          <h1>Your learning journey starts here.</h1>
          <p className="subtitle">
            Claim your free EDU tokens every 24 hours and
            explore the world of Web3.
          </p>
        </section>

        <section className="balance-card">
          <div>
            <p className="card-label">YOUR EDU BALANCE</p>
            <h2>{tokenBalance} EDU</h2>
            <p className="muted">
              {walletAddress
                ? 'Wallet connected. Your balance will appear here soon.'
                : 'Connect your wallet to view your balance.'}
            </p>
          </div>
          <div className="token-icon">E</div>
        </section>

        <section className="claim-card">
          <p className="eyebrow">DAILY TOKEN FAUCET</p>
          <h2>Claim 10 EDU</h2>
          <p className="muted">
            You can claim 10 EDU tokens once every 24 hours.
          </p>
         <button
  className="claim-button"
  onClick={handleClaimTokens}
  disabled={!walletAddress || claiming || !eligibleToClaim}
>
  {claiming
  ? 'Claiming...'
  : !walletAddress
    ? 'Connect wallet to claim'
    : eligibleToClaim
      ? 'Claim 10 EDU'
      : 'Already claimed — try again in 24 hours'}
</button>
        
          <p className="small-note">
  {!walletAddress
    ? 'Connect your wallet to check your claim status.'
    : eligibleToClaim
      ? 'You are eligible to claim 10 EDU now!'
      : 'Your 24-hour cooldown is active. Please try again later.'}
</p>
        </section>

        <section className="activity-card">
  <h2>Recent Activity</h2>

  {recentActivity.length === 0 ? (
    <p className="muted">
      No recent claims yet.
    </p>
  ) : (
    recentActivity.map((activity, index) => (
      <div key={activity.transactionHash} className="activity-item">
        <h3>Claimed {activity.amount}</h3>
        <p className="muted">{activity.date}</p>
        <a
          href={`https://sepolia.etherscan.io/tx/${activity.transactionHash}`}
          target="_blank"
          rel="noreferrer"
        >
          View transaction
        </a>
      </div>
    ))
  )}
</section>
        {error && <p className="muted">{error}</p>}

        <footer>
          EduToken Faucet · Powered by Ethereum Sepolia
        </footer>
      </main>
    </div>
  )
}

export default App
