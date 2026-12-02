const db = require('../config/db');

// 1. Get publications uploaded ONLY by this specific user
exports.getMyPublications = async (req, res) => {
    try {
        // In a fully secure app, we'd get userId from req.user.id via JWT.
        const userId = req.query.userId; 
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        const result = await db.query(
            `SELECT p.id, p.title, p.author, p.status, p.created_at, f.file_path, f.file_size 
             FROM publications p 
             LEFT JOIN files f ON p.id = f.publication_id 
             WHERE p.contributor_id = $1 
             ORDER BY p.created_at DESC`, 
            [userId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching your publications' });
    }
};

// 2. Get saved favorites ONLY for this user
exports.getMyFavorites = async (req, res) => {
    try {
        const userId = req.query.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        const result = await db.query(
            `SELECT p.id, p.title, p.description, f.file_path, f.file_size 
             FROM favorites fav 
             JOIN publications p ON fav.publication_id = p.id 
             LEFT JOIN files f ON p.id = f.publication_id 
             WHERE fav.user_id = $1 
             ORDER BY fav.created_at DESC`, 
            [userId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching favorites' });
    }
};

// 3. Toggle Favorite (Add/Remove)
exports.toggleFavorite = async (req, res) => {
    try {
        const { userId, publicationId } = req.body;
        
        if (!userId || !publicationId) {
            return res.status(400).json({ message: 'Missing user or publication ID' });
        }

        // Check if it exists
        const existing = await db.query(
            'SELECT id FROM favorites WHERE user_id = $1 AND publication_id = $2', 
            [userId, publicationId]
        );

        if (existing.rows.length > 0) {
            // Remove it
            await db.query('DELETE FROM favorites WHERE user_id = $1 AND publication_id = $2', [userId, publicationId]);
            res.json({ message: 'Removed from favorites', status: 'removed' });
        } else {
            // Add it
            await db.query('INSERT INTO favorites (user_id, publication_id) VALUES ($1, $2)', [userId, publicationId]);
            res.json({ message: 'Added to favorites', status: 'added' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error updating favorites' });
    }
};