const express = require('express');
const path = require('path');
require('./config/db'); 

const app = express();

// 1. JSON parser
app.use(express.json());

// 2. Serve static files (THIS MUST COME BEFORE THE 404 HANDLER)
app.use(express.static(path.join(__dirname, '../frontend')));

// 3. API Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// 4. Test route
app.get('/api/health', (req, res) => {
    res.json({ status: 'success', message: 'SSDL Backend is alive!' });
});

// 5. 404 Catch-all (MUST BE LAST)
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

module.exports = app;