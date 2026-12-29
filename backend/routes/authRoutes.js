const express = require('express');
const router = express.Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');
const { 
    register, login, verifyEmail, getMe, changePassword, forgotPassword, resetPassword 
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', register);
router.post('/login', login);
router.get('/verify-email', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Protected routes
router.get('/me', verifyToken, getMe);
router.put('/password', verifyToken, changePassword);

// --- Google OAuth Routes ---
router.get('/google', passport.authenticate('google', { 
    scope: ['profile', 'email'],
    prompt: 'select_account'
}));

router.get('/google/callback', 
    passport.authenticate('google', { session: false, failureRedirect: '/auth/login.html?error=google_failed' }),
    (req, res) => {
        try {
            const token = jwt.sign(
                { id: req.user.id, role: req.user.role, email: req.user.email, name: req.user.name },
                process.env.JWT_SECRET || 'ssdl_super_secret_key_2026',
                { expiresIn: '1d' }
            );
            const userStr = encodeURIComponent(JSON.stringify({
                id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role
            }));
            res.redirect(`/auth/google-success.html?token=${token}&user=${userStr}`);
        } catch (err) {
            res.redirect('/auth/login.html?error=token_failed');
        }
    }
);

module.exports = router;