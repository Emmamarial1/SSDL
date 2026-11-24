const express = require('express');
const path = require('path');
require('./config/db'); 

const app = express();

app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve the PDF files securely
app.use('/uploads', express.static(path.join(__dirname, '../storage/uploads')));

// --- API ROUTES ---

// 1. Auth Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// 2. Publication Routes
const publicationRoutes = require('./routes/publicationRoutes');
app.use('/api/publications', publicationRoutes);

// 3. Admin Routes (NEW)
const adminRoutes = require('./routes/adminRoutes');
app.use('/api/admin', adminRoutes);

// 4. Favorites Routes (NEW)
const favoriteRoutes = require('./routes/favoriteRoutes');
app.use('/api/favorites', favoriteRoutes);

// 5. Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'success', message: 'SSDL Backend is alive!' });
});

// 6. 404 Catch-all (MUST be last)
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

module.exports = app;