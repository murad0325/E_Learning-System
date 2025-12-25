const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
    createPayoutRequest,
    getMyPayoutRequests,
    getAllPayoutRequests,
    approvePayoutRequest,
    rejectPayoutRequest
} = require('../controllers/payoutController');

// Instructor routes
router.post('/request', auth, roleCheck('instructor'), createPayoutRequest);
router.get('/my-requests', auth, roleCheck('instructor'), getMyPayoutRequests);

// Admin routes
router.get('/admin/all', auth, roleCheck('admin'), getAllPayoutRequests);
router.post('/admin/approve/:id', auth, roleCheck('admin'), approvePayoutRequest);
router.post('/admin/reject/:id', auth, roleCheck('admin'), rejectPayoutRequest);

module.exports = router;
