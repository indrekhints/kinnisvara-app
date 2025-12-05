const { Strategy: JwtStrategy, ExtractJwt } = require("passport-jwt");
const passport = require("passport");
const pool = require("./db");  // kui DB fail on samas kaustas

const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET
};

passport.use(
    new JwtStrategy(opts, async (jwt_payload, done) => {
        try {
            const { rows } = await pool.query(
                "SELECT uid, email FROM users WHERE uid = $1",
                [jwt_payload.uid]
            );

            if (rows.length === 0) return done(null, false);

            return done(null, rows[0]);
        } catch (err) {
            return done(err, false);
        }
    })
);

module.exports = passport;
