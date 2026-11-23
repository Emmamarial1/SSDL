const express = require('express');
const router = express.Router();
const { getPublications, createPublication, getPublicationById } = require('../controllers/publicationController');
const upload = require('../middleware/upload');

router.get('/', getPublications);
router.post('/', upload.single('pdf'), createPublication);

// THIS IS THE MISSING ROUTE FOR THE READER
router.get('/:id', getPublicationById);

module.exports = router;