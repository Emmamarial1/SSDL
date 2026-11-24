const fs = require('fs');
const path = require('path');
const db = require('./config/db');

const runMigration = async () => {
    try {
        const sqlPath = path.join(__dirname, '../database/migrations/002_favorites.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        
        console.log('Running migration 002...');
        await db.query(sql);
        console.log('Migration 002 completed successfully! Favorites table created.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
};

runMigration();