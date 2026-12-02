const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Use an environment variable for this in production (.env)
const JWT_SECRET = process.env.JWT_SECRET || 'ssdl_super_secret_key_2026';

// 1. Register a new user
exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Check if user exists
        const userExists = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: 'An account with this email already exists.' });
        }

        // Hash the password (10 salt rounds)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        const newUser = await db.query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
            [name, email, hashedPassword, role || 'reader']
        );

        // Generate JWT Token (expires in 7 days)
        const token = jwt.sign(
            { id: newUser.rows[0].id, role: newUser.rows[0].role }, 
            JWT_SECRET, 
            { expiresIn: '7d' }
        );

        res.status(201).json({ token, user: newUser.rows[0] });
    } catch (err) {
        console.error("Register Error:", err);
        res.status(500).json({ message: 'Server error during registration.' });
    }
};

// 2. Login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(400).json({ message: 'Invalid email or password.' });
        }

        const user = result.rows[0];

        // Compare passwords
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ message: 'Invalid email or password.' });
        }

        // Generate JWT Token
        const token = jwt.sign(
            { id: user.id, role: user.role }, 
            JWT_SECRET, 
            { expiresIn: '7d' }
        );

        res.json({ 
            token, 
            user: { id: user.id, name: user.name, email: user.email, role: user.role } 
        });
    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).json({ message: 'Server error during login.' });
    }
};