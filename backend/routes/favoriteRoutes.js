const express = require('express');
const router = express.Router();
const { addFavorite, getFavorites, removeFavorite } = require('../controllers/favoriteController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.post('/', addFavorite);
router.get('/', getFavorites);
router.delete('/:id', removeFavorite);

module.exports = router;