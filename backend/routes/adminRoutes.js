const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Protect all routes in this file
router.use(verifyToken);
router.use(isAdmin);

// --- Dashboard Stats ---
router.get('/stats', adminController.getDashboardStats);

// --- Publications Moderation ---
router.get('/pending', adminController.getPendingPublications);
router.put('/publications/:id/status', adminController.updateStatus);

// --- Master Publication Management ---
router.get('/publications', adminController.getAllPublications);
router.delete('/publications/:id', adminController.deletePublication);

// --- User Management ---
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);

// --- Category Management ---
router.get('/categories', adminController.getAllCategoriesAdmin);
router.post('/categories', adminController.createCategory);
router.delete('/categories/:id', adminController.deleteCategory);

// --- Analytics ---
router.get('/analytics', adminController.getAnalytics);

// --- Contact Messages (NEW) ---
router.get('/messages', adminController.getMessages);
router.put('/messages/:id/read', adminController.markMessageRead);
router.delete('/messages/:id', adminController.deleteMessage);

module.exports = router;