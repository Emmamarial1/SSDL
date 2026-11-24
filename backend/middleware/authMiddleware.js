const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // Look for the token in the headers
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    // The token usually comes as "Bearer eyJhbGciOi..."
    const token = authHeader.split(' ')[1]; 
    if (!token) {
        return res.status(401).json({ message: 'Access denied. Invalid token format.' });
    }

    try {
        // Verify the token using our secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key_change_this_later');
        req.user = decoded; // Add user data (id, role) to the request
        next(); // Let them pass!
    } catch (err) {
        res.status(400).json({ message: 'Invalid token.' });
    }
};

module.exports = verifyToken;