const express = require('express');
const router = express.Router();
const {
    flagContent,
    resolveFlag,
    getFlaggedContent,
    updateVisibility,
    incrementVersion
} = require('../controllers/contentController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.use(auth);

// Admin routes
router.get('/flagged', roleCheck('admin'), getFlaggedContent);
router.post('/flag/:courseId', roleCheck('admin'), flagContent);
router.put('/flag/:courseId/:flagId/resolve', roleCheck('admin'), resolveFlag);

// Instructor/Admin routes
router.put('/visibility/:courseId', updateVisibility);
router.put('/version/:courseId', incrementVersion);

module.exports = router;
