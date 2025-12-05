const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

//kasutaja registreerumine

router.post("/register", async (req, res) => {
    const { email, password } = req.body;

    try {
        const hashed = await bcrypt.hash(password, 10);

        await pool.query(
            "INSERT INTO users (email, password) VALUES ($1, $2)",
            [email, hashed]
        );

        res.json({ message: "User registered" });

    } catch (err) {
        res.status(500).json({ error: "Registration failed" });
    }
});
//____________________________________________________________________

router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (!result.rows.length) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const user = result.rows[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ error: "Invalid credentials" });

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {   //see annab jwt tokeni
            expiresIn: "7d",
        });

        res.json({ token });

    } catch (err) {
        res.status(500).json({ error: "Login failed" });
    }
});

module.exports = router;
