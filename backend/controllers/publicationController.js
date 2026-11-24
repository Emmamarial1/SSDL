const db = require('../config/db');

// Get all APPROVED publications (with optional search)
const getPublications = async (req, res) => {
    try {
        const { search } = req.query;
        
        let query = `
            SELECT p.id, p.title, p.description, p.status, p.created_at, f.file_path 
            FROM publications p 
            LEFT JOIN files f ON p.id = f.publication_id 
            WHERE p.status = 'approved'
        `;
        let values = [];

        // If a search term is provided, add it to the query
        if (search) {
            query += ` AND (p.title ILIKE $1 OR p.description ILIKE $1)`;
            values.push(`%${search}%`);
        }

        query += ` ORDER BY p.created_at DESC`;

        const result = await db.query(query, values);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching publications' });
    }
};

// Create a new publication WITH a PDF file
const createPublication = async (req, res) => {
    try {
        const { title, description } = req.body;
        const contributor_id = req.user.id; 
        
        if (!req.file) {
            return res.status(400).json({ message: 'A PDF file is required.' });
        }

        const filePath = req.file.filename;

        const pubResult = await db.query(
            "INSERT INTO publications (title, description, contributor_id, status) VALUES ($1, $2, $3, 'pending') RETURNING id",
            [title, description, contributor_id]
        );
        const publicationId = pubResult.rows[0].id;

        await db.query(
            "INSERT INTO files (publication_id, file_path, file_size, mime_type) VALUES ($1, $2, $3, $4)",
            [publicationId, filePath, req.file.size, req.file.mimetype]
        );
        
        res.status(201).json({ message: 'Publication submitted for review successfully!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error creating publication' });
    }
};

// Get a single publication by ID
const getPublicationById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query(
            `SELECT p.id, p.title, p.description, p.created_at, f.file_path 
             FROM publications p 
             LEFT JOIN files f ON p.id = f.publication_id 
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

module.exports = { getPublications, createPublication, getPublicationById };