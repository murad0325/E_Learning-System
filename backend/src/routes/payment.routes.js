const express = require('express');
const {
    getAllPayments,
    getPaymentStats,
    getPendingPayments,
    approvePayment,
    rejectPayment,
    refundPayment,
    createPayment,
    getMyPayments,
    getInstructorEarnings
} = require('../controllers/paymentController');

const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

// All routes are protected
router.use(auth);

// Student routes
router.post('/create', createPayment);
router.get('/my-payments', getMyPayments);

// Instructor routes
router.get('/instructor/earnings', roleCheck('instructor', 'admin'), getInstructorEarnings);

// Admin routes
router.get('/pending', roleCheck('admin'), getPendingPayments);
router.get('/admin/all', roleCheck('admin'), getAllPayments);
router.get('/admin/stats', roleCheck('admin'), getPaymentStats);
router.post('/approve/:id', roleCheck('admin'), approvePayment);
router.post('/reject/:id', roleCheck('admin'), rejectPayment);
router.post('/refund/:id', roleCheck('admin'), refundPayment);

module.exports = router;
