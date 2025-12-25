const express = require('express');
const router = express.Router();
const {
    getBlogs,
    getBlog,
    createBlog,
    updateBlog,
    deleteBlog,
    likeBlog,
    addComment,
    getAdminBlogs
} = require('../controllers/blogController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validators = require('../middleware/validator');

// Public routes
router.get('/', getBlogs);
router.get('/:id', validators.validateId, getBlog);

// Protected routes
router.use(auth);

// Like and comment routes
router.post('/:id/like', validators.validateId, likeBlog);
router.post('/:id/comment', validators.validateId, addComment);

// Admin/Instructor routes
// Admin/Instructor routes
const upload = require('../config/multer');

router.get('/admin/all', roleCheck('instructor', 'admin'), getAdminBlogs);
router.post('/', roleCheck('instructor', 'admin'), upload.single('thumbnail'), validators.createBlog, createBlog);
router.put('/:id', roleCheck('instructor', 'admin'), upload.single('thumbnail'), validators.validateId, updateBlog);
router.delete('/:id', roleCheck('instructor', 'admin'), validators.validateId, deleteBlog);

module.exports = router;
