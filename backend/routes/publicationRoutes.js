const express = require('express');
const router = express.Router();
const { getPublications, createPublication } = require('../controllers/publicationController');
const upload = require('../middleware/upload'); // Import multer

router.get('/', getPublications);

// Add 'upload.single("pdf")' to handle the file
router.post('/', upload.single('pdf'), createPublication);

module.exports = router;