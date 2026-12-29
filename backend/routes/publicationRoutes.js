const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const publicationController = require('../controllers/publicationController');
const { verifyToken } = require('../middleware/authMiddleware'); 

// 1. Configure Multer for File Storage
const storageDir = path.join(__dirname, '../../storage/uploads');
if (!fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, storageDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed!'), false);
        }
    }
});

// 2. Define Routes

// Upload Route (Protected by login token)
router.post('/upload', verifyToken, upload.single('file'), publicationController.createPublication);

// Get logged-in user's submissions
router.get('/my-submissions', verifyToken, publicationController.getMySubmissions);

// Log Download Route (NEW: For Analytics tracking)
router.post('/:id/download', publicationController.logDownload);

// Public Routes
router.get('/', publicationController.getPublications);
router.get('/categories/all', publicationController.getCategories);
router.get('/:id', publicationController.getPublicationById);

module.exports = router;