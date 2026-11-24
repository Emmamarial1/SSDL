const express = require('express');
const router = express.Router();
const { getPendingSubmissions, approvePublication } = require('../controllers/adminController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.use(isAdmin);

router.get('/submissions', getPendingSubmissions);
router.put('/submissions/:id/approve', approvePublication);

module.exports = router;