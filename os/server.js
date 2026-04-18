const express = require("express");
const bcrypt = require("bcrypt");
const cors = require("cors");
const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.static(__dirname)); // serve index.html
// In-memory storage
let users = [];
let otpStore = {};
// Strong Password Check
function isStrongPassword(password) {
    return password.length >= 8 &&
           /[A-Z]/.test(password) &&
           /[0-9]/.test(password) &&
           /[!@#$%^&*]/.test(password);
}

// Register API
app.post("/register", async (req, res) => {
    let { username, password } = req.body;

    if (!username || !password) {
        return res.json({ message: "All fields required" });
    }

    // Check if user already exists
    let existingUser = users.find(u => u.username === username);
    if (existingUser) {
        return res.json({ message: "User already exists" });
    }

    // Strong password check
    if (!isStrongPassword(password)) {
        return res.json({
            message: "Weak password (Use 8+ chars, 1 uppercase, 1 number, 1 special char)"
        });
    }

    let hashed = await bcrypt.hash(password, 10);

    users.push({ username, password: hashed });

    console.log("✅ Registered:", username);

    res.json({ message: "User Registered Successfully ✅" });
});

//  Login API
app.post("/login", async (req, res) => {
    console.log("👉 Login API hit");

    let { username, password } = req.body;

    let user = users.find(u => u.username === username);

    if (!user) {
        console.log("❌ User not found");
        return res.json({ message: "User not found" });
    }

    let match = await bcrypt.compare(password, user.password);

    if (!match) {
        console.log("❌ Wrong password");
        return res.json({ message: "Wrong password" });
    }

    // Generate OTP
    let otp = Math.floor(100000 + Math.random() * 900000);
    otpStore[username] = otp;

    console.log("🔐 OTP for", username, ":", otp);

    res.json({ status: "OTP_REQUIRED" });
});

//  OTP Verification API
app.post("/verify-otp", (req, res) => {
    let { username, otp } = req.body;

    if (!otpStore[username]) {
        return res.json({ message: "No OTP found. Please login again." });
    }

    if (otpStore[username] == otp) {
        delete otpStore[username];

        console.log("✅ OTP verified:", username);

        res.json({ message: "Login Successful ✅" });
    } else {
        console.log("❌ Invalid OTP");

        res.json({ message: "Invalid OTP ❌" });
    }
});

//  Start Server
app.listen(3000, () => {
    console.log("🚀 Server running at http://localhost:3000");
});