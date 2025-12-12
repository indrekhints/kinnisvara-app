const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const passport = require("./config/passport");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());          // lubab front-endil päringuid teha
app.use(express.json());  // lubab POST päringuid JSON formaadis töödelda
app.use(passport.initialize());  // autentimine


/* __________________________________________-Auth____________________________________ */
//🔹 Middleware logimiseks iga päringu kohta
app.use((req, res, next) => {
    console.log("Incoming request:", req.method, req.url);
    console.log("Body:", req.body);
    next();
});

// Routes
app.use("/auth", require("./routes/auth"));

// Protected
app.get(
    "/profile",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
        res.json({ user: req.user });
    }
);

/* _____________________________________________________________________________________ */

app.post("/api/users", async (req, res) => {
    const { name, email, phone } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO users (name, email, phone, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING *`,
            [name, email, phone]
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database insert failed" });
    }
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});