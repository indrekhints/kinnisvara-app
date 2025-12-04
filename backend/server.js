const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());          // lubab front-endil päringuid teha
app.use(express.json());  // lubab POST päringuid JSON formaadis töödelda


/* app.get('/test-create-users-table', async (req, res) => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name TEXT,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);
        await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT');
        await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT");
        res.send('Users tabel loodud ja email veerg olemas!');
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}); */

// POST – insert new user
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