const express = require('express');
const {
    updateVideoProgress,
    getLectureRetention
} = require('../controllers/analyticsController');

const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.use(auth);

// Student routes
router.post('/video-progress', updateVideoProgress);

// Instructor routes
router.get('/retention/:lectureId', roleCheck('instructor', 'admin'), getLectureRetention);

module.exports = router;
