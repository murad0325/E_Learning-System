const express = require('express');
const {
    setLectureSchedule,
    getAvailableLectures,
    updateDripSettings,
    getCourseSchedules
} = require('../controllers/dripContentController');

const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Instructor routes
router.post('/schedule/:lectureId', roleCheck('instructor'), setLectureSchedule);
router.put('/settings/:courseId', roleCheck('instructor'), updateDripSettings);
router.get('/schedules/:courseId', roleCheck('instructor'), getCourseSchedules);

// Student routes
router.get('/available/:courseId', getAvailableLectures);

module.exports = router;
