const db = require('../config/db');

// Get all APPROVED publications (for the public library)
const getPublications = async (req, res) => {
    try {
        const result = await db.query(
            "SELECT id, title, description, status, created_at FROM publications WHERE status = 'approved' ORDER BY created_at DESC"
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching publications' });
    }
};

// Create a new publication (Contributor submission)
const createPublication = async (req, res) => {
    try {
        const { title, description, contributor_id } = req.body;
        
        // For now, we default the status to 'approved' so we can see it immediately.
        // Later, we will change this to 'pending' for the admin moderation workflow.
        const result = await db.query(
            "INSERT INTO publications (title, description, contributor_id, status) VALUES ($1, $2, $3, 'approved') RETURNING *",
            [title, description, contributor_id || 1] // Defaulting to user ID 1 for testing
        );
        
        res.status(201).json({ message: 'Publication created successfully', publication: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error creating publication' });
    }
};

module.exports = { getPublications, createPublication };