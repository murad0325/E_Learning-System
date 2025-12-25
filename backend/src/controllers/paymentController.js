const Payment = require('../models/Payment');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const Settings = require('../models/Settings');

// @desc    Get all payments (admin)
// @route   GET /api/payments/admin/all
// @access  Private (Admin)
exports.getAllPayments = async (req, res, next) => {
    try {
        const { status, method, startDate, endDate, page = 1, limit = 20 } = req.query;

        const query = {};
        if (status && status !== 'all') query.status = status;
        if (method && method !== 'all') query.paymentMethod = method;
        if (startDate || endDate) {
            query.paymentDate = {};
            if (startDate) query.paymentDate.$gte = new Date(startDate);
            if (endDate) query.paymentDate.$lte = new Date(endDate);
        }

        const skip = (page - 1) * limit;

        const [payments, total] = await Promise.all([
            Payment.find(query)
                .populate('student', 'name email')
                .populate('course', 'title price thumbnail')
                .populate('instructor', 'name email')
                .populate('approvedBy', 'name')
                .sort({ paymentDate: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Payment.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            data: payments,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get payment statistics
// @route   GET /api/payments/admin/stats
// @access  Private (Admin)
exports.getPaymentStats = async (req, res, next) => {
    try {
        const { days = 30 } = req.query;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));

        const [stats, dailyRevenue, methodBreakdown, recentPayments] = await Promise.all([
            Payment.getStats(startDate, new Date()),
            Payment.getDailyRevenue(parseInt(days)),
            Payment.getMethodBreakdown(),
            Payment.find({ status: 'approved' })
                .populate('student', 'name')
                .populate('course', 'title')
                .sort({ paymentDate: -1 })
                .limit(5)
        ]);

        // Get pending count
        const pendingCount = await Payment.countDocuments({ status: 'pending' });

        res.status(200).json({
            success: true,
            data: {
                ...stats,
                pendingCount,
                dailyRevenue,
                methodBreakdown,
                recentPayments
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get pending payments
// @route   GET /api/payments/pending
// @access  Private (Admin)
exports.getPendingPayments = async (req, res, next) => {
    try {
        const payments = await Payment.find({ status: 'pending' })
            .populate('student', 'name email')
            .populate('course', 'title price thumbnail')
            .sort({ paymentDate: -1 });

        res.status(200).json({
            success: true,
            data: payments
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Approve payment
// @route   POST /api/payments/approve/:id
// @access  Private (Admin)
exports.approvePayment = async (req, res, next) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('course');

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        if (payment.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Payment already processed'
            });
        }

        // Get instructor commission from Settings
        const settings = await Settings.getSettings();
        const instructorCommissionPercent = settings.instructorCommission || 70; // Default 70%

        // Calculate earnings based on admin settings
        const instructorEarning = (payment.amount * instructorCommissionPercent) / 100;
        const platformFee = payment.amount - instructorEarning;

        // Update payment
        payment.status = 'approved';
        payment.approvedAt = new Date();
        payment.approvedBy = req.user.id;
        payment.platformFee = platformFee;
        payment.instructorEarning = instructorEarning;
        await payment.save();

        // Create or update enrollment
        const courseId = payment.course._id || payment.course;

        let enrollment = await Enrollment.findOne({
            student: payment.student,
            course: courseId
        });

        console.log('Approval: Looking for enrollment with student:', payment.student, 'course:', courseId);
        console.log('Approval: Found enrollment:', enrollment ? enrollment._id : 'NOT FOUND');

        if (enrollment) {
            enrollment.paymentStatus = 'completed';
            await enrollment.save();
            console.log('Approval: Updated enrollment paymentStatus to completed');
        } else {
            enrollment = await Enrollment.create({
                student: payment.student,
                course: courseId,
                paymentStatus: 'completed',
                transactionId: payment.transactionId,
                paymentMethod: payment.paymentMethod
            });
            console.log('Approval: Created new enrollment with completed status');
        }

        // Add student to course
        await Course.findByIdAndUpdate(courseId, {
            $addToSet: { enrolledStudents: payment.student }
        });

        res.status(200).json({
            success: true,
            message: 'Payment approved successfully',
            data: payment
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Reject payment
// @route   POST /api/payments/reject/:id
// @access  Private (Admin)
exports.rejectPayment = async (req, res, next) => {
    try {
        const { reason } = req.body;

        const payment = await Payment.findById(req.params.id);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        if (payment.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Payment already processed'
            });
        }

        payment.status = 'rejected';
        payment.notes = reason || 'Rejected by admin';
        payment.approvedBy = req.user.id;
        payment.approvedAt = new Date();
        await payment.save();

        // Update enrollment if exists
        await Enrollment.findOneAndUpdate(
            { student: payment.student, course: payment.course },
            { paymentStatus: 'rejected', isActive: false }
        );

        res.status(200).json({
            success: true,
            message: 'Payment rejected',
            data: payment
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Refund payment
// @route   POST /api/payments/refund/:id
// @access  Private (Admin)
exports.refundPayment = async (req, res, next) => {
    try {
        const { reason } = req.body;

        const payment = await Payment.findById(req.params.id);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        if (payment.status !== 'approved') {
            return res.status(400).json({
                success: false,
                message: 'Can only refund approved payments'
            });
        }

        payment.status = 'refunded';
        payment.refundReason = reason;
        await payment.save();

        // Remove enrollment
        await Enrollment.findOneAndUpdate(
            { student: payment.student, course: payment.course },
            { isActive: false, paymentStatus: 'refunded' }
        );

        // Remove from course
        await Course.findByIdAndUpdate(payment.course, {
            $pull: { enrolledStudents: payment.student }
        });

        res.status(200).json({
            success: true,
            message: 'Payment refunded',
            data: payment
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create payment (from enrollment)
// @route   POST /api/payments/create
// @access  Private
exports.createPayment = async (req, res, next) => {
    try {
        const { courseId, transactionId, paymentMethod, paymentPhone } = req.body;

        // Get course
        const course = await Course.findById(courseId).populate('instructor');
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if payment already exists
        const existingPayment = await Payment.findOne({ transactionId });
        if (existingPayment) {
            return res.status(400).json({
                success: false,
                message: 'Transaction ID already used'
            });
        }

        // Create payment record
        const payment = await Payment.create({
            transactionId,
            student: req.user.id,
            course: courseId,
            instructor: course.instructor._id,
            amount: course.price,
            originalPrice: course.price,
            paymentMethod,
            paymentPhone,
            status: 'pending'
        });

        // Create pending enrollment
        await Enrollment.create({
            student: req.user.id,
            course: courseId,
            paymentStatus: 'pending',
            transactionId,
            paymentMethod
        });

        res.status(201).json({
            success: true,
            message: 'Payment submitted for approval',
            data: payment
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get my payments (student)
// @route   GET /api/payments/my-payments
// @access  Private
exports.getMyPayments = async (req, res, next) => {
    try {
        const payments = await Payment.find({ student: req.user.id })
            .populate('course', 'title thumbnail price')
            .sort({ paymentDate: -1 });

        res.status(200).json({
            success: true,
            data: payments
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get instructor earnings
// @route   GET /api/payments/instructor/earnings
// @access  Private (Instructor)
exports.getInstructorEarnings = async (req, res, next) => {
    try {
        const payments = await Payment.find({
            instructor: req.user.id,
            status: 'approved'
        })
            .populate('student', 'name')
            .populate('course', 'title')
            .sort({ paymentDate: -1 });

        const totalEarnings = payments.reduce((sum, p) => sum + (p.instructorEarning || 0), 0);
        const totalSales = payments.length;

        res.status(200).json({
            success: true,
            data: {
                payments,
                totalEarnings,
                totalSales
            }
        });
    } catch (error) {
        next(error);
    }
};
