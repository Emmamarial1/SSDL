const db = require('../config/db');

// Get all APPROVED publications
const getPublications = async (req, res) => {
    try {
        // We join with the files table to get the PDF path
        const result = await db.query(
            `SELECT p.id, p.title, p.description, p.status, p.created_at, f.file_path 
             FROM publications p 
             LEFT JOIN files f ON p.id = f.publication_id 
             WHERE p.status = 'approved' 
             ORDER BY p.created_at DESC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching publications' });
    }
};

// Create a new publication WITH a PDF file
const createPublication = async (req, res) => {
    try {
        const { title, description, contributor_id } = req.body;
        
        // 1. Check if file was uploaded by multer
        if (!req.file) {
            return res.status(400).json({ message: 'A PDF file is required.' });
        }

        const filePath = req.file.filename;

        // 2. Insert the publication
        const pubResult = await db.query(
            "INSERT INTO publications (title, description, contributor_id, status) VALUES ($1, $2, $3, 'approved') RETURNING id",
            [title, description, contributor_id || 1]
        );
        const publicationId = pubResult.rows[0].id;

        // 3. Insert the file record linked to the publication
        await db.query(
            "INSERT INTO files (publication_id, file_path, file_size, mime_type) VALUES ($1, $2, $3, $4)",
            [publicationId, filePath, req.file.size, req.file.mimetype]
        );
        
        res.status(201).json({ message: 'Publication and PDF uploaded successfully!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error creating publication' });
    }
};

module.exports = { getPublications, createPublication };