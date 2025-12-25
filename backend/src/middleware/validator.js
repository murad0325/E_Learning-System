const { body, param, query, validationResult } = require('express-validator');

// Middleware to handle validation results
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};

// Validation rules
const validators = {
    // User registration
    register: [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        body('role').optional().isIn(['student', 'instructor']).withMessage('Invalid role'),
        handleValidationErrors
    ],

    // Login
    login: [
        body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
        body('password').notEmpty().withMessage('Password is required'),
        handleValidationErrors
    ],

    // Course creation
    createCourse: [
        body('title').trim().notEmpty().withMessage('Course title is required'),
        body('description').trim().notEmpty().withMessage('Course description is required'),
        body('category').notEmpty().withMessage('Category is required'),
        body('level').optional().isIn(['beginner', 'intermediate', 'advanced']),
        body('price').optional().isNumeric().withMessage('Price must be a number'),
        handleValidationErrors
    ],

    // Lecture creation
    createLecture: [
        body('course').notEmpty().withMessage('Course ID is required'),
        body('title').trim().notEmpty().withMessage('Lecture title is required'),
        body('type').isIn(['video', 'pdf', 'resource']).withMessage('Invalid lecture type'),
        body('order').optional().isNumeric().withMessage('Order must be a number'),
        handleValidationErrors
    ],

    // Quiz creation
    createQuiz: [
        body('course').notEmpty().withMessage('Course ID is required'),
        body('title').trim().notEmpty().withMessage('Quiz title is required'),
        body('questions').isArray({ min: 1 }).withMessage('At least one question is required'),
        body('duration').optional().isNumeric().withMessage('Duration must be a number'),
        body('passingScore').optional().isNumeric().withMessage('Passing score must be a number'),
        handleValidationErrors
    ],

    // Blog creation
    createBlog: [
        body('title').trim().notEmpty().withMessage('Blog title is required'),
        body('content').trim().notEmpty().withMessage('Blog content is required'),
        body('category').optional().trim(),
        handleValidationErrors
    ],

    // ObjectId validation
    validateId: [
        param('id').isMongoId().withMessage('Invalid ID format'),
        handleValidationErrors
    ]
};

module.exports = validators;
