const express = require('express');
const path = require('path');
require('./config/db'); 

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// 1. Auth Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// 2. Publication Routes
const publicationRoutes = require('./routes/publicationRoutes');
app.use('/api/publications', publicationRoutes);

// 3. Test route
app.get('/api/health', (req, res) => {
    res.json({ status: 'success', message: 'SSDL Backend is alive!' });
});

// 4. 404 Catch-all (MUST BE LAST)
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

module.exports = app;