const express = require('express');
const path = require('path');
const session = require('express-session');
const passport = require('./config/passport'); 
require('./config/db'); 

const app = express();

// ==========================================
// 1. MIDDLEWARE SETUP
// ==========================================

// Session middleware (Required for Passport OAuth)
app.use(session({
    secret: process.env.SESSION_SECRET || 'ssdl_session_secret_998877',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, // Set to true if using HTTPS in production
        maxAge: 24 * 60 * 60 * 1000 
    }
}));

// Initialize Passport for Google OAuth
app.use(passport.initialize());
app.use(passport.session());

// Body Parsers (JSON and URL-encoded)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// 2. STATIC FILE SERVING
// ==========================================

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve the uploaded PDF files securely
app.use('/uploads', express.static(path.join(__dirname, '../storage/uploads')));

// ==========================================
// 3. API ROUTES
// ==========================================

// Authentication Routes (Login, Register, Google OAuth, Password Reset)
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Publication Routes (Library, Upload, Downloads, My Submissions)
const publicationRoutes = require('./routes/publicationRoutes');
app.use('/api/publications', publicationRoutes);

// Admin Routes (Moderation, Users, Categories, Analytics)
const adminRoutes = require('./routes/adminRoutes');
app.use('/api/admin', adminRoutes);

// Favorites Routes (Save/Remove Books)
const favoriteRoutes = require('./routes/favoriteRoutes');
app.use('/api/favorites', favoriteRoutes);

// Reading History Routes (Track what users read)
const historyRoutes = require('./routes/historyRoutes');
app.use('/api/history', historyRoutes);

// Contact Form Route (Sends email to admin)
const contactRoutes = require('./routes/contactRoutes');
app.use('/api/contact', contactRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'success', message: 'SSDL Backend is alive!' });
});

// ==========================================
// 4. CATCH-ALL ROUTES (Must be at the bottom)
// ==========================================

// API 404 Catch-all (Returns JSON error)
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API Route not found' });
});

// Frontend 404 Catch-all (Serves the custom 404.html page)
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, '../frontend/404.html'));
});

module.exports = app;