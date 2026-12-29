const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const db = require('./db');

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    // FIXED: Absolute URL is required for the callback
    callbackURL: "http://localhost:3000/api/auth/google/callback",
    proxy: true
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails[0].value;
        const googleId = profile.id;
        const name = profile.displayName || 'Google User';

        // 1. Check if user exists by Google ID
        let userResult = await db.query('SELECT * FROM users WHERE google_id = $1', [googleId]);
        if (userResult.rows.length > 0) {
            return done(null, userResult.rows[0]);
        }

        // 2. Check if user exists by Email (If they previously signed up normally)
        userResult = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userResult.rows.length > 0) {
            // Link the Google ID to their existing account and verify them
            const updatedUser = await db.query(
                'UPDATE users SET google_id = $1, provider = $2, is_email_verified = true WHERE email = $3 RETURNING *',
                [googleId, 'google', email]
            );
            return done(null, updatedUser.rows[0]);
        }

        // 3. Create a brand new user via Google
        const newUserResult = await db.query(
            'INSERT INTO users (email, name, role, is_email_verified, provider, google_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [email, name, 'reader', true, 'google', googleId]
        );
        
        return done(null, newUserResult.rows[0]);
    } catch (err) {
        console.error("Google Auth Error:", err);
        return done(err, null);
    }
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
    try {
        const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
        done(null, result.rows[0]);
    } catch (err) {
        done(err, null);
    }
});

module.exports = passport;