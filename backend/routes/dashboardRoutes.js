const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken } = require('../middleware/authMiddleware');

// Protect all dashboard routes
router.use(verifyToken);

router.get('/publications', dashboardController.getMyPublications);
router.get('/favorites', dashboardController.getMyFavorites);
router.post('/favorites/toggle', dashboardController.toggleFavorite);

module.exports = router;