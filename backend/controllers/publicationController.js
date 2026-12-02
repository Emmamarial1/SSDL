const db = require('../config/db');

// 1. Get all APPROVED publications (for the public Library)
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

        if (sort === 'oldest') {
            query += ` ORDER BY p.created_at ASC`;
        } else if (sort === 'title') {
            query += ` ORDER BY p.title ASC`;
        } else {
            query += ` ORDER BY p.created_at DESC`;
        }

        const result = await db.query(query, values);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching publications' });
    }
};

// 2. Create a new publication (Uploads go to 'pending')
const createPublication = async (req, res) => {
    try {
        // Include author in the destructuring
        const { title, author, description, category_id } = req.body; 
        
        // CRITICAL: Use the logged-in user's ID from the token
        const contributor_id = req.user.id; 
        
        if (!req.file) {
            return res.status(400).json({ message: 'A PDF file is required.' });
        }

        const filePath = req.file.filename;

        // Insert publication as 'pending' WITH the author
        const pubResult = await db.query(
            "INSERT INTO publications (title, author, description, category_id, contributor_id, status) VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING id",
            [title, author, description, category_id || null, contributor_id]
        );
        const publicationId = pubResult.rows[0].id;

        // Insert file details
        await db.query(
            "INSERT INTO files (publication_id, file_path, file_size, mime_type) VALUES ($1, $2, $3, $4)",
            [publicationId, filePath, req.file.size, req.file.mimetype]
        );
        
        res.status(201).json({ message: 'Publication submitted for review successfully!' });
    } catch (err) {
        console.error("Database Insert Error:", err);
        res.status(500).json({ message: 'Server error creating publication' });
    }
};

// 3. Get a single publication by ID (for the Reader)
const getPublicationById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query(
            `SELECT p.id, p.title, p.author, p.description, p.created_at, 
                    f.file_path, f.file_size, c.name as category_name 
             FROM publications p 
             LEFT JOIN files f ON p.id = f.publication_id 
             LEFT JOIN categories c ON p.category_id = c.id
             WHERE p.id = $1`,
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Publication not found' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching publication' });
    }
};

// 4. Get all categories
const getCategories = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM categories ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching categories' });
    }
};

// 5. Get logged-in user's submissions (for Contributor Dashboard)
const getMySubmissions = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT p.id, p.title, p.status, p.created_at, c.name as category_name 
             FROM publications p 
             LEFT JOIN categories c ON p.category_id = c.id
             WHERE p.contributor_id = $1 
             ORDER BY p.created_at DESC`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching submissions' });
    }
};

module.exports = { getPublications, createPublication, getPublicationById, getCategories, getMySubmissions };