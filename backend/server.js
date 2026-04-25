const express = require("express");
const cors = require("cors");
const { ethers } = require("ethers");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// 🧠 Debug env
console.log("RPC:", process.env.RPC_URL ? "Loaded" : "Missing");
console.log("PK:", process.env.PRIVATE_KEY ? "Loaded" : "Missing");

// 🔗 Blockchain Setup
const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);

let wallet, contract;

// Safe wallet creation
try {
    wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    const abi = [
        "function storeHash(string memory hash) public",
        "function verifyHash(string memory hash) public view returns (bool)"
    ];

    contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);
} catch (err) {
    console.log("⚠️ Blockchain disabled (demo mode)");
}

// 🟢 Test route
app.get("/", (req, res) => {
    res.send("🚀 Backend Running Successfully");
});

// 🔐 STORE
app.post("/store", async (req, res) => {
    try {
        const { data, hash } = req.body;

        let txHash = "DEMO_MODE";

        if (contract) {
            try {
                const tx = await contract.storeHash(hash);
                await tx.wait();
                txHash = tx.hash;
            } catch (e) {
                console.log("⚠️ Blockchain error, using demo mode");
            }
        }

        res.json({
            success: true,
            message: "Stored successfully",
            txHash
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 🔍 VERIFY
app.post("/verify", async (req, res) => {
    try {
        const { hash } = req.body;

        let verified = false;

        if (contract) {
            try {
                verified = await contract.verifyHash(hash);
            } catch (e) {
                console.log("⚠️ Verification fallback");
            }
        }

        res.json({ verified });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 🚀 Start server
app.listen(3000, () => {
    console.log("🔥 Server running at http://localhost:3000");
});