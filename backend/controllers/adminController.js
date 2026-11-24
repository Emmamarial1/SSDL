const db = require('../config/db');

const getPendingSubmissions = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT p.id, p.title, p.description, p.created_at, u.email as contributor_email
             FROM publications p 
             LEFT JOIN users u ON p.contributor_id = u.id
             WHERE p.status = 'pending' 
             ORDER BY p.created_at ASC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching pending submissions' });
    }
};

const approvePublication = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query(
            "UPDATE publications SET status = 'approved' WHERE id = $1 RETURNING *",
            [id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Not found' });
        res.json({ message: 'Publication approved successfully!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error approving publication' });
    }
};

module.exports = { getPendingSubmissions, approvePublication };