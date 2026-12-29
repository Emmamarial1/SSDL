const db = require('../config/db');

const getPublications = async (req, res) => {
    try {
        const { search, categories, sort } = req.query;
        let query = `
            SELECT p.id, p.title, p.author, p.description, p.status, p.created_at, 
                   f.file_path, f.file_size, c.name as category_name
            FROM publications p 
            LEFT JOIN files f ON p.id = f.publication_id 
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.status = 'approved'
        `;
        let values = [];
        let paramCount = 1;

        if (search) {
            query += ` AND (p.title ILIKE $${paramCount} OR p.description ILIKE $${paramCount})`;
            values.push(`%${search}%`);
            paramCount++;
        }
        if (categories) {
            const ids = categories.split(',').map(Number);
            query += ` AND p.category_id = ANY($${paramCount}::int[])`;
            values.push(ids);
            paramCount++;
        }
        if (sort === 'oldest') query += ` ORDER BY p.created_at ASC`;
        else if (sort === 'title') query += ` ORDER BY p.title ASC`;
        else query += ` ORDER BY p.created_at DESC`;

        const result = await db.query(query, values);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

const createPublication = async (req, res) => {
    try {
        const { title, author, description, category_id } = req.body; 
        const contributor_id = req.user.id; 
        if (!req.file) return res.status(400).json({ message: 'A PDF file is required.' });

        const filePath = req.file.filename;
        const pubResult = await db.query(
            "INSERT INTO publications (title, author, description, category_id, contributor_id, status) VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING id",
            [title, author, description, category_id || null, contributor_id]
        );
        const publicationId = pubResult.rows[0].id;
        await db.query(
            "INSERT INTO files (publication_id, file_path, file_size, mime_type) VALUES ($1, $2, $3, $4)",
            [publicationId, filePath, req.file.size, req.file.mimetype]
        );
        res.status(201).json({ message: 'Publication submitted successfully!' });
    } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

// UPDATED: Now includes download count and related books
const getPublicationById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await db.query(
            `SELECT p.id, p.title, p.author, p.description, p.created_at, p.category_id,
                    f.file_path, f.file_size, c.name as category_name,
                    (SELECT COUNT(*) FROM download_events WHERE publication_id = p.id) as download_count
             FROM publications p 
             LEFT JOIN files f ON p.id = f.publication_id 
             LEFT JOIN categories c ON p.category_id = c.id
             WHERE p.id = $1`, [id]
        );
        
        if (result.rows.length === 0) return res.status(404).json({ message: 'Not found' });
        
        const publication = result.rows[0];
        
        // Get 3 related books from the same category
        if (publication.category_id) {
            const related = await db.query(
                `SELECT p.id, p.title, p.author, f.file_path, c.name as category_name
                 FROM publications p 
                 LEFT JOIN files f ON p.id = f.publication_id 
                 LEFT JOIN categories c ON p.category_id = c.id
                 WHERE p.category_id = $1 AND p.id != $2 AND p.status = 'approved'
                 ORDER BY p.created_at DESC
                 LIMIT 3`, [publication.category_id, id]
            );
            publication.related = related.rows;
        } else {
            publication.related = [];
        }
        
        res.json(publication);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getCategories = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM categories ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const getMySubmissions = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT p.id, p.title, p.status, p.created_at, c.name as category_name 
             FROM publications p LEFT JOIN categories c ON p.category_id = c.id
             WHERE p.contributor_id = $1 ORDER BY p.created_at DESC`, [req.user.id]
        );
        res.json(result.rows);
    } catch (err) { res.status(500).json({ message: 'Server error' }); }
};

const logDownload = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user ? req.user.id : null;
        await db.query("INSERT INTO download_events (publication_id, user_id) VALUES ($1, $2)", [id, user_id]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ message: 'Error logging download' }); }
};

module.exports = { getPublications, createPublication, getPublicationById, getCategories, getMySubmissions, logDownload };