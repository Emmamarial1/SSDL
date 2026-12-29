const db = require('../config/db');

// 1. Log that a user opened a book
const logReading = async (req, res) => {
    try {
        const { publication_id } = req.body;
        const user_id = req.user.id;

        // If the record exists, update the timestamp. If not, insert a new one.
        await db.query(`
            INSERT INTO reading_history (user_id, publication_id, last_read_at)
            VALUES ($1, $2, CURRENT_TIMESTAMP)
            ON CONFLICT (user_id, publication_id) 
            DO UPDATE SET last_read_at = CURRENT_TIMESTAMP
        `, [user_id, publication_id]);

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error logging reading history' });
    }
};

// 2. Get the user's reading history
const getHistory = async (req, res) => {
    try {
        const user_id = req.user.id;
        
        const result = await db.query(`
            SELECT p.id, p.title, p.author, p.description, c.name as category_name, 
                   f.file_path, rh.last_read_at
            FROM reading_history rh
            JOIN publications p ON rh.publication_id = p.id
            LEFT JOIN files f ON p.id = f.publication_id
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE rh.user_id = $1
            ORDER BY rh.last_read_at DESC
        `, [user_id]);

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching history' });
    }
};

// 3. Clear reading history
const clearHistory = async (req, res) => {
    try {
        const user_id = req.user.id;
        await db.query('DELETE FROM reading_history WHERE user_id = $1', [user_id]);
        res.json({ message: 'History cleared' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error clearing history' });
    }
};

module.exports = { logReading, getHistory, clearHistory };