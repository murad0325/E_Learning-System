const express = require('express');
const router = express.Router();
const {
    enrollCourse,
    getMyCourses,
    updateProgress,
    getCourseStudents,
    checkEnrollment,
    getInstructorStudents
} = require('../controllers/enrollmentController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validators = require('../middleware/validator');

router.use(auth);

router.post('/', roleCheck('student'), enrollCourse);
router.get('/my-courses', roleCheck('student'), getMyCourses);
router.get('/check/:courseId', checkEnrollment); // Check enrollment status
router.put('/:id/progress', roleCheck('student'), validators.validateId, updateProgress);
router.get('/course/:courseId/students', roleCheck('instructor', 'admin'), getCourseStudents);
router.get('/instructor/students', roleCheck('instructor'), getInstructorStudents);

module.exports = router;
