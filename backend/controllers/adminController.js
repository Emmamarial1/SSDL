const db = require('../config/db');

// 1. Get Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await db.query('SELECT COUNT(*) FROM users');
        const totalPublications = await db.query('SELECT COUNT(*) FROM publications');
        const pendingPublications = await db.query("SELECT COUNT(*) FROM publications WHERE status = 'pending'");
        const approvedPublications = await db.query("SELECT COUNT(*) FROM publications WHERE status = 'approved'");

        res.json({
            totalUsers: parseInt(totalUsers.rows[0].count),
            totalPublications: parseInt(totalPublications.rows[0].count),
            pendingPublications: parseInt(pendingPublications.rows[0].count),
            approvedPublications: parseInt(approvedPublications.rows[0].count)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching stats' });
    }
};

// 2. Get all publications that need review
const getPendingPublications = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT p.id, p.title, p.author, p.description, p.status, p.created_at, 
                    f.file_path, u.email as contributor_email 
             FROM publications p 
             LEFT JOIN files f ON p.id = f.publication_id 
             LEFT JOIN users u ON p.contributor_id = u.id
             WHERE p.status = 'pending' 
             ORDER BY p.created_at ASC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching pending publications' });
    }
};

// 3. Update publication status (Approve / Reject)
const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const result = await db.query(
            'UPDATE publications SET status = $1 WHERE id = $2 RETURNING *',
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Publication not found' });
        }

        res.json({ message: `Publication ${status} successfully`, publication: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error updating status' });
    }
};

// 4. Get all users
const getAllUsers = async (req, res) => {
    try {
        const result = await db.query('SELECT id, email, role, created_at FROM users ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching users' });
    }
};

// 5. Update a user's role
const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['reader', 'contributor', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const result = await db.query(
            'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, email, role',
            [role, id]
        );

        if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
        
        res.json({ message: 'Role updated successfully', user: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error updating role' });
    }
};

// 6. Delete a user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM users WHERE id = $1', [id]);
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error deleting user' });
    }
};

// 7. Get ALL publications (for master table)
const getAllPublications = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT p.id, p.title, p.author, p.status, p.created_at, 
                    c.name as category_name, u.email as contributor_email 
             FROM publications p 
             LEFT JOIN categories c ON p.category_id = c.id
             LEFT JOIN users u ON p.contributor_id = u.id
             ORDER BY p.created_at DESC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching publications' });
    }
};

// 8. Delete a publication
const deletePublication = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM publications WHERE id = $1', [id]);
        res.json({ message: 'Publication deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error deleting publication' });
    }
};

// 9. Get all categories (Admin view with publication count)
const getAllCategoriesAdmin = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT c.id, c.name, c.description, COUNT(p.id) as pub_count 
            FROM categories c
            LEFT JOIN publications p ON c.id = p.category_id
            GROUP BY c.id, c.name, c.description
            ORDER BY c.id ASC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching categories' });
    }
};

// 10. Add a new category
const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        
        // Check if category exists
        const existing = await db.query('SELECT * FROM categories WHERE name = $1', [name]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ message: 'Category already exists' });
        }

        const result = await db.query(
            'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
            [name, description]
        );
        res.status(201).json({ message: 'Category created successfully', category: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error creating category' });
    }
};

// 11. Delete a category
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM categories WHERE id = $1', [id]);
        res.json({ message: 'Category deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Cannot delete category. It may be in use by publications.' });
    }
};

module.exports = { 
    getDashboardStats, 
    getPendingPublications, 
    updateStatus, 
    getAllUsers, 
    updateUserRole, 
    deleteUser,
    getAllPublications,
    deletePublication,
    getAllCategoriesAdmin,
    createCategory,
    deleteCategory
};