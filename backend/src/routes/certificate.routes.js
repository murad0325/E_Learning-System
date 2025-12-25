const express = require('express');
const router = express.Router();
const {
    issueCertificate,
    getCertificate
} = require('../controllers/certificateController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes are protected
router.use(auth);

router.post('/issue', roleCheck('student', 'instructor', 'admin'), issueCertificate);
router.get('/:courseId', roleCheck('student', 'instructor', 'admin'), getCertificate);

module.exports = router;
