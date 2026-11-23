const express = require('express');
const path = require('path');
require('./config/db'); 

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Auth Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Publication Routes (These lines belong HERE in app.js, not in publicationRoutes.js)
const publicationRoutes = require('./routes/publicationRoutes');
app.use('/api/publications', publicationRoutes);

// Test route
app.get('/api/health', (req, res) => {
    res.json({ status: 'success', message: 'SSDL Backend is alive!' });
});

// 404 Catch-all
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

module.exports = app;