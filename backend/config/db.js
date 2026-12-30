const { Pool } = require('pg');
const path = require('path');

// Load .env from project root (on Render, dotenv won't override existing env vars)
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const isProduction = process.env.NODE_ENV === 'production';
const connectionString = process.env.DATABASE_URL;

// Use DATABASE_URL (Neon/Render) when present; otherwise fall back to local DB_* vars
const poolConfig = connectionString
    ? {
          connectionString,
          ssl:
              isProduction ||
              connectionString.includes('neon.tech') ||
              connectionString.includes('sslmode=require')
                  ? { rejectUnauthorized: false }
                  : false,
      }
    : {
          user: process.env.DB_USER,
          host: process.env.DB_HOST,
          database: process.env.DB_NAME,
          password: process.env.DB_PASSWORD,
          port: process.env.DB_PORT,
          ssl: false,
      };

const pool = new Pool(poolConfig);

// Test the connection
pool.connect((err, client, release) => {
    if (err) {
        return console.error('Error acquiring client', err.stack);
    }
    console.log('Connected to PostgreSQL Database successfully!');
    release();
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle PostgreSQL client', err);
});

module.exports = pool;
