const PayoutRequest = require('../models/PayoutRequest');
const Payment = require('../models/Payment');

// @desc    Create payout request (Instructor)
// @route   POST /api/payouts/request
// @access  Private (Instructor)
exports.createPayoutRequest = async (req, res, next) => {
    try {
        const { amount, paymentMethod, accountNumber, accountName, bankName, branchName, routingNumber } = req.body;

        // Parse amount to number
        const requestAmount = parseFloat(amount);

        if (!requestAmount || requestAmount < 10) {
            return res.status(400).json({
                success: false,
                message: 'Minimum payout amount is ৳10'
            });
        }

        // Calculate available balance
        const payments = await Payment.find({
            instructor: req.user.id,
            status: 'approved'
        });

        const totalEarnings = payments.reduce((sum, p) => sum + (p.instructorEarning || 0), 0);

        // Check pending payouts
        const pendingPayouts = await PayoutRequest.find({
            instructor: req.user.id,
            status: { $in: ['pending', 'approved', 'completed'] }
        });

        const pendingAmount = pendingPayouts.reduce((sum, p) => sum + p.amount, 0);
        const availableBalance = totalEarnings - pendingAmount;

        if (requestAmount > availableBalance) {
            return res.status(400).json({
                success: false,
                message: `Insufficient balance. Available: ৳${availableBalance.toLocaleString()}. You requested: ৳${requestAmount.toLocaleString()}`
            });
        }

        const payoutRequest = await PayoutRequest.create({
            instructor: req.user.id,
            amount: requestAmount,
            paymentMethod,
            accountNumber,
            accountName,
            bankName,
            branchName,
            routingNumber
        });

        res.status(201).json({
            success: true,
            message: 'Payout request submitted successfully',
            data: payoutRequest
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get instructor's payout requests
// @route   GET /api/payouts/my-requests
// @access  Private (Instructor)
exports.getMyPayoutRequests = async (req, res, next) => {
    try {
        const requests = await PayoutRequest.find({ instructor: req.user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all payout requests (Admin)
// @route   GET /api/payouts/admin/all
// @access  Private (Admin)
exports.getAllPayoutRequests = async (req, res, next) => {
    try {
        const { status } = req.query;
        const query = status && status !== 'all' ? { status } : {};

        const requests = await PayoutRequest.find(query)
            .populate('instructor', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Approve payout request (Admin)
// @route   POST /api/payouts/admin/approve/:id
// @access  Private (Admin)
exports.approvePayoutRequest = async (req, res, next) => {
    try {
        const { transactionId } = req.body;

        const request = await PayoutRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Payout request not found'
            });
        }

        if (request.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Request already processed'
            });
        }

        request.status = 'completed';
        request.processedBy = req.user.id;
        request.processedAt = new Date();
        request.transactionId = transactionId;
        await request.save();

        res.status(200).json({
            success: true,
            message: 'Payout request approved and completed',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Reject payout request (Admin)
// @route   POST /api/payouts/admin/reject/:id
// @access  Private (Admin)
exports.rejectPayoutRequest = async (req, res, next) => {
    try {
        const { reason } = req.body;

        const request = await PayoutRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Payout request not found'
            });
        }

        if (request.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Request already processed'
            });
        }

        request.status = 'rejected';
        request.processedBy = req.user.id;
        request.processedAt = new Date();
        request.notes = reason;
        await request.save();

        res.status(200).json({
            success: true,
            message: 'Payout request rejected',
            data: request
        });
    } catch (error) {
        next(error);
    }
};
