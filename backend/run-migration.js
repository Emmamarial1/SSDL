const fs = require('fs');
const path = require('path');
const db = require('./config/db');

const runMigration = async () => {
    try {
        const sqlPath = path.join(__dirname, '../database/migrations/001_initial_schema.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        
        console.log('Running migration...');
        await db.query(sql);
        console.log('Migration completed successfully! Tables created.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
};

runMigration();