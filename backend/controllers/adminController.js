const db = require('../config/db');

// 1. Get Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await db.query('SELECT COUNT(*) FROM users');
        const totalPublications = await db.query('SELECT COUNT(*) FROM publications');
        const pendingPublications = await db.query("SELECT COUNT(*) FROM publications WHERE status = 'pending'");
        const approvedPublications = await db.query("SELECT COUNT(*) FROM publications WHERE status = 'approved'");
        const unreadMessages = await db.query("SELECT COUNT(*) FROM contact_messages WHERE is_read = false");

        res.json({
            totalUsers: parseInt(totalUsers.rows[0].count),
            totalPublications: parseInt(totalPublications.rows[0].count),
            pendingPublications: parseInt(pendingPublications.rows[0].count),
            approvedPublications: parseInt(approvedPublications.rows[0].count),
            unreadMessages: parseInt(unreadMessages.rows[0].count)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching stats' });
    }
};

// 2. Get Pending Publications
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

// 3. Update Publication Status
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

// 4. Get All Users
const getAllUsers = async (req, res) => {
    try {
        const result = await db.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching users' });
    }
};

// 5. Update User Role
const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['reader', 'contributor', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const result = await db.query(
            'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, email, role',
            [role, id]
        );

        if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
        
        res.json({ message: 'Role updated successfully', user: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error updating role' });
    }
};

// 6. Delete User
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

// 7. Get All Publications (Master Table)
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

// 8. Delete Publication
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

// 9. Get All Categories (Admin View)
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

// 10. Create Category
const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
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

// 11. Delete Category
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM categories WHERE id = $1', [id]);
        res.json({ message: 'Category deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Cannot delete category. It may be in use.' });
    }
};

// 12. Get Analytics Data
const getAnalytics = async (req, res) => {
    try {
        const totalDownloads = await db.query('SELECT COUNT(*) FROM download_events');
        const totalUsers = await db.query('SELECT COUNT(*) FROM users');
        const totalPublications = await db.query('SELECT COUNT(*) FROM publications');

        const topBooks = await db.query(`
            SELECT p.title, COUNT(d.id) as download_count
            FROM download_events d JOIN publications p ON d.publication_id = p.id
            GROUP BY p.id, p.title ORDER BY download_count DESC LIMIT 5
        `);

        const recentDownloads = await db.query(`
            WITH date_series AS (
                SELECT generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, '1 day'::interval)::date AS date
            )
            SELECT ds.date, COALESCE(COUNT(d.id), 0) as count
            FROM date_series ds LEFT JOIN download_events d ON ds.date = DATE(d.downloaded_at)
            GROUP BY ds.date ORDER BY ds.date ASC
        `);

        const categoryStats = await db.query(`
            SELECT c.name, COUNT(d.id) as download_count
            FROM categories c JOIN publications p ON c.id = p.category_id JOIN download_events d ON p.id = d.publication_id
            GROUP BY c.id, c.name ORDER BY download_count DESC LIMIT 5
        `);

        res.json({
            totalDownloads: parseInt(totalDownloads.rows[0].count),
            totalUsers: parseInt(totalUsers.rows[0].count),
            totalPublications: parseInt(totalPublications.rows[0].count),
            topBooks: topBooks.rows,
            recentDownloads: recentDownloads.rows,
            categoryStats: categoryStats.rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching analytics' });
    }
};

// 13. Get Contact Messages
const getMessages = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching messages' });
    }
};

// 14. Mark Message as Read
const markMessageRead = async (req, res) => {
    try {
        await db.query('UPDATE contact_messages SET is_read = true WHERE id = $1', [req.params.id]);
        res.json({ message: 'Marked as read' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error marking message as read' });
    }
};

// 15. Delete Message
const deleteMessage = async (req, res) => {
    try {
        await db.query('DELETE FROM contact_messages WHERE id = $1', [req.params.id]);
        res.json({ message: 'Message deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error deleting message' });
    }
};

// Export all functions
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
    deleteCategory,
    getAnalytics,
    getMessages,
    markMessageRead,
    deleteMessage
};