const express = require('express');
const router = express.Router();
const { logReading, getHistory, clearHistory } = require('../controllers/historyController');
const { verifyToken } = require('../middleware/authMiddleware');

// All history routes require the user to be logged in
router.use(verifyToken);

router.post('/', logReading);
router.get('/', getHistory);
router.delete('/', clearHistory);

module.exports = router;