const { Pool } = require('pg');
const path = require('path');

// Load the .env file from the root directory (two levels up from config)
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

// Create a connection pool
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// Test the connection
pool.connect((err, client, release) => {
    if (err) {
        return console.error('Error acquiring client', err.stack);
    }
    console.log('Connected to PostgreSQL Database successfully!');
    release();
});

module.exports = pool;