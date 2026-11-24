const express = require('express');
const router = express.Router();
const { getPublications, createPublication, getPublicationById } = require('../controllers/publicationController');
const upload = require('../middleware/upload');
const verifyToken = require('../middleware/authMiddleware'); // Import the bouncer

router.get('/', getPublications);
router.get('/:id', getPublicationById);

// Add verifyToken before the upload middleware
router.post('/', verifyToken, upload.single('pdf'), createPublication);

module.exports = router;