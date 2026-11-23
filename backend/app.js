const express = require('express');
const path = require('path');
require('./config/db'); 

const app = express();

app.use(express.json());
// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// SERVE THE PDF FILES (This line was likely missing)
app.use('/uploads', express.static(path.join(__dirname, '../storage/uploads')));

// Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const publicationRoutes = require('./routes/publicationRoutes');
app.use('/api/publications', publicationRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'success', message: 'SSDL Backend is alive!' });
});

// 404 Catch-all
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

module.exports = app;