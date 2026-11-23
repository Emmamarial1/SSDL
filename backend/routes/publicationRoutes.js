const express = require('express');
const router = express.Router();
const { getPublications, createPublication } = require('../controllers/publicationController');

router.get('/', getPublications);
router.post('/', createPublication);

module.exports = router;