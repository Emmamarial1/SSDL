const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/db');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/mailer');

// --- Registration & Verification ---
const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const userExists = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const verificationToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); 

        await db.query(
            `INSERT INTO users (name, email, password_hash, role, is_email_verified, verification_token, verification_expires_at) 
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [name, email, passwordHash, role || 'reader', false, verificationToken, expiresAt]
        );
        await sendVerificationEmail(email, verificationToken);
        res.status(201).json({ message: 'Registration successful! Please check your email to verify your account.' });
    } catch (err) { res.status(500).json({ message: 'Server error during registration' }); }
};

const verifyEmail = async (req, res) => {
    try {
        const { token } = req.query;
        const user = await db.query('SELECT * FROM users WHERE verification_token = $1 AND is_email_verified = false', [token]);
        if (user.rows.length === 0) return res.status(400).json({ message: 'Invalid or already used verification link.' });
        if (user.rows[0].verification_expires_at < new Date()) return res.status(400).json({ message: 'Link expired. Please register again.' });

        await db.query('UPDATE users SET is_email_verified = true, verification_token = NULL, verification_expires_at = NULL WHERE id = $1', [user.rows[0].id]);
        res.json({ message: 'Email verified successfully! You can now log in.' });
    } catch (err) { res.status(500).json({ message: 'Server error during verification' }); }
};

// --- Login & Profile ---
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) return res.status(400).json({ message: 'Invalid credentials' });

        if (user.rows[0].provider === 'google' && !user.rows[0].password_hash) {
            return res.status(400).json({ message: 'Please log in using the "Continue with Google" button.' });
        }
        const validPassword = await bcrypt.compare(password, user.rows[0].password_hash);
        if (!validPassword) return res.status(400).json({ message: 'Invalid credentials' });

        if (!user.rows[0].is_email_verified) {
            return res.status(403).json({ message: 'Please verify your email address before logging in. Check your inbox.' });
        }

        const token = jwt.sign(
            { id: user.rows[0].id, role: user.rows[0].role, email: user.rows[0].email, name: user.rows[0].name },
            process.env.JWT_SECRET || 'ssdl_super_secret_key_2026',
            { expiresIn: '1d' }
        );

        res.json({ message: 'Logged in successfully', token, user: { id: user.rows[0].id, name: user.rows[0].name, email: user.rows[0].email, role: user.rows[0].role } });
    } catch (err) { res.status(500).json({ message: 'Server error during login' }); }
};

const getMe = async (req, res) => {
    try {
        const result = await db.query('SELECT id, name, email, role, created_at FROM users WHERE id = $1', [req.user.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
        res.json(result.rows[0]);
    } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
        
        if (!user.rows[0].password_hash) return res.status(400).json({ message: 'You logged in with Google.' });
        const validPassword = await bcrypt.compare(currentPassword, user.rows[0].password_hash);
        if (!validPassword) return res.status(400).json({ message: 'Incorrect current password' });

        const salt = await bcrypt.genSalt(10);
        const newPasswordHash = await bcrypt.hash(newPassword, salt);
        await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newPasswordHash, req.user.id]);
        res.json({ message: 'Password updated successfully' });
    } catch (err) { res.status(500).json({ message: 'Server error changing password' }); }
};

// --- Password Reset (NEW) ---
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await db.query('SELECT * FROM users WHERE email = $1', [email]);

        // Security: Don't reveal if the email exists or not
        if (user.rows.length === 0) {
            return res.json({ message: 'If an account exists with that email, a reset link has been sent.' });
        }

        // If user registered via Google, don't allow password reset
        if (user.rows[0].provider === 'google' && !user.rows[0].password_hash) {
            return res.status(400).json({ message: 'This account uses Google Login. Please log in with Google.' });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        await db.query(
            'UPDATE users SET reset_password_token = $1, reset_password_expires = $2 WHERE email = $3',
            [resetToken, expiresAt, email]
        );

        await sendPasswordResetEmail(email, resetToken);
        res.json({ message: 'If an account exists with that email, a reset link has been sent.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        
        // Find user by token and check expiry
        const user = await db.query(
            'SELECT * FROM users WHERE reset_password_token = $1 AND reset_password_expires > $2',
            [token, new Date()]
        );

        if (user.rows.length === 0) {
            return res.status(400).json({ message: 'Invalid or expired reset token.' });
        }

        const salt = await bcrypt.genSalt(10);
        const newPasswordHash = await bcrypt.hash(newPassword, salt);

        await db.query(
            'UPDATE users SET password_hash = $1, reset_password_token = NULL, reset_password_expires = NULL WHERE id = $2',
            [newPasswordHash, user.rows[0].id]
        );

        res.json({ message: 'Password reset successfully! You can now log in.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { register, login, verifyEmail, getMe, changePassword, forgotPassword, resetPassword };