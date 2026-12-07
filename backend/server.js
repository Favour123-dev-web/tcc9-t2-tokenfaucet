
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const supabase = require("./supabase");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("EduToken Faucet Backend is running!");
});

// Supabase connection test
app.get("/api/test-supabase", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("claims")
      .select("*")
      .limit(1);

    if (error) {
      throw error;
    }

    res.json({
      message: "Supabase connected successfully!",
      data
    });
  } catch (error) {
    console.error("Supabase error:", error.message);

    res.status(500).json({
      message: "Supabase connection test failed",
      error: error.message
    });
  }
});
// Save a faucet claim
app.post("/api/claims", async (req, res) => {
  try {
    const { wallet_address, transaction_hash, amount } = req.body;

    if (!wallet_address || !transaction_hash) {
      return res.status(400).json({
        message: "Wallet address and transaction hash are required."
      });
    }

    const { data, error } = await supabase
      .from("claims")
      .insert([
        {
          wallet_address,
          transaction_hash,
          amount: amount || 10
        }
      ])
      .select();

    if (error) throw error;

    res.status(201).json({
      message: "Claim recorded successfully!",
      data
    });

  } catch (error) {
    console.error("Claim recording error:", error.message);

    res.status(500).json({
      message: "Failed to record claim.",
      error: error.message
    });
  }
});
// Get claim history for a wallet
app.get("/api/claims/:walletAddress", async (req, res) => {
  try {
    const { walletAddress } = req.params;

    const { data, error } = await supabase
      .from("claims")
      .select("*")
      .ilike("wallet_address", walletAddress)
      .order("claimed_at", { ascending: false });

    if (error) throw error;

    res.json({
      message: "Claim history retrieved successfully!",
      data
    });

  } catch (error) {
    console.error("Claim history error:", error.message);

    res.status(500).json({
      message: "Failed to retrieve claim history.",
      error: error.message
    });
  }
});
// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
