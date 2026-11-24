const db = require('../config/db');

const addFavorite = async (req, res) => {
    try {
        const { publication_id } = req.body;
        const user_id = req.user.id;
        await db.query(
            'INSERT INTO favorites (user_id, publication_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [user_id, publication_id]
        );
        res.status(201).json({ message: 'Added to favourites!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getFavorites = async (req, res) => {
    try {
        const user_id = req.user.id;
        const result = await db.query(
            `SELECT p.id, p.title, p.description, f.file_path 
             FROM favorites fav
             JOIN publications p ON fav.publication_id = p.id
             LEFT JOIN files f ON p.id = f.publication_id
             WHERE fav.user_id = $1`,
            [user_id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const removeFavorite = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;
        await db.query('DELETE FROM favorites WHERE user_id = $1 AND publication_id = $2', [user_id, id]);
        res.json({ message: 'Removed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { addFavorite, getFavorites, removeFavorite };