const express = require('express');
const router = express.Router();
const {
    getCourses,
    getCourse,
    createCourse,
    updateCourse,
    deleteCourse,
    getInstructorCourses,
    addReview,
    getCategories,
    getInstructorReviews,
    getCourseReviews,
    replyToReview
} = require('../controllers/courseController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validators = require('../middleware/validator');

router.get('/', getCourses);
router.get('/categories', getCategories);

// Instructor routes (Moved up to avoid conflict with /:id)
router.get('/instructor/my-courses', auth, roleCheck('instructor'), getInstructorCourses);
router.get('/instructor/reviews', auth, roleCheck('instructor'), getInstructorReviews);

router.get('/:id', validators.validateId, getCourse);

// Protected routes
router.use(auth);

const upload = require('../config/multer');

const { validate, courseRules } = require('../middleware/validation');

router.post('/', roleCheck('instructor'), upload.single('thumbnail'), validate(courseRules), createCourse);
router.put('/:id', roleCheck('instructor', 'admin'), upload.single('thumbnail'), validators.validateId, updateCourse);
router.delete('/:id', roleCheck('instructor', 'admin'), validators.validateId, deleteCourse);
router.get('/:id/reviews', roleCheck('instructor', 'admin'), validators.validateId, getCourseReviews);
router.post('/:id/reviews', roleCheck('student'), validators.validateId, addReview);
router.post('/:id/reviews/:reviewId/reply', roleCheck('instructor'), validators.validateId, replyToReview);
router.post('/temp/inject-review', roleCheck('instructor'), require('../controllers/courseController').addDummyReview);

module.exports = router;
