const express = require('express');
const router = express.Router();
const { getPublications, createPublication, getPublicationById } = require('../controllers/publicationController');
const upload = require('../middleware/upload');
// Notice the curly braces around verifyToken:
const { verifyToken } = require('../middleware/authMiddleware'); 

router.get('/', getPublications);
router.get('/:id', getPublicationById);

// Now verifyToken is a function, so this will work perfectly
router.post('/', verifyToken, upload.single('pdf'), createPublication);

module.exports = router;