const express = require('express');
const router = express.Router();
const {
    getResources,
    getAllResources,
    getCategories,
    addResource,
    uploadResource,
    updateResource,
    deleteResource,
    downloadResource
} = require('../controllers/libraryController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validators = require('../middleware/validator');
const upload = require('../config/multer');
const optionalAuth = require('../middleware/optionalAuth');

// Public routes
router.get('/', optionalAuth, getResources);
router.get('/categories', getCategories);

// Protected routes
router.use(auth);

// Admin routes
router.get('/admin', roleCheck('admin', 'instructor'), getAllResources);

// Resource management
router.post('/', roleCheck('instructor', 'admin'), addResource);
router.post('/upload', roleCheck('instructor', 'admin'), upload.single('libraryFile'), uploadResource);
router.put('/:id', roleCheck('instructor', 'admin'), validators.validateId, updateResource);
router.delete('/:id', roleCheck('admin', 'instructor'), validators.validateId, deleteResource);
router.get('/:id/download', validators.validateId, downloadResource);

module.exports = router;

