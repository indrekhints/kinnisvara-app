const { Strategy, ExtractJwt } = require("passport-jwt");
const pool = require("./db"); // kui sinu db on config/db.js failis, muuda vastavalt

const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET,
};

module.exports = new Strategy(opts, async (jwtPayload, done) => {
    try {
        const result = await pool.query("SELECT id, email FROM users WHERE id = $1", [
            jwtPayload.id,
        ]);

        if (!result.rows.length) {
            return done(null, false);
        }

        return done(null, result.rows[0]);
    } catch (err) {
        return done(err, false);
    }
});
