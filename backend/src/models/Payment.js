const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    // Transaction details
    transactionId: {
        type: String,
        required: true,
        unique: true
    },

    // Parties involved
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    // Amount details
    amount: {
        type: Number,
        required: true
    },
    originalPrice: {
        type: Number
    },
    discount: {
        type: Number,
        default: 0
    },
    couponCode: {
        type: String
    },
    platformFee: {
        type: Number,
        default: 0
    },
    instructorEarning: {
        type: Number,
        default: 0
    },

    // Payment method details
    paymentMethod: {
        type: String,
        enum: ['bkash', 'nagad', 'rocket', 'bank', 'card', 'free'],
        required: true
    },
    paymentPhone: {
        type: String
    },

    // Status
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'refunded', 'failed'],
        default: 'pending'
    },

    // Timestamps
    paymentDate: {
        type: Date,
        default: Date.now
    },
    approvedAt: {
        type: Date
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    // Additional info
    notes: {
        type: String
    },
    refundReason: {
        type: String
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed
    }
}, {
    timestamps: true
});

// Indexes for better query performance
paymentSchema.index({ student: 1, status: 1 });
paymentSchema.index({ course: 1, status: 1 });
paymentSchema.index({ instructor: 1, status: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ paymentDate: -1 });
paymentSchema.index({ status: 1, paymentDate: -1 });

// Virtual for formatted amount
paymentSchema.virtual('formattedAmount').get(function () {
    return `৳${this.amount.toLocaleString()}`;
});

// Static method to get payment statistics
paymentSchema.statics.getStats = async function (startDate, endDate) {
    const match = {};
    if (startDate || endDate) {
        match.paymentDate = {};
        if (startDate) match.paymentDate.$gte = startDate;
        if (endDate) match.paymentDate.$lte = endDate;
    }

    const stats = await this.aggregate([
        { $match: { ...match, status: 'approved' } },
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: '$amount' },
                totalTransactions: { $sum: 1 },
                avgTransactionValue: { $avg: '$amount' },
                totalPlatformFees: { $sum: '$platformFee' },
                totalInstructorEarnings: { $sum: '$instructorEarning' }
            }
        }
    ]);

    return stats[0] || {
        totalRevenue: 0,
        totalTransactions: 0,
        avgTransactionValue: 0,
        totalPlatformFees: 0,
        totalInstructorEarnings: 0
    };
};

// Static method to get daily revenue
paymentSchema.statics.getDailyRevenue = async function (days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return this.aggregate([
        {
            $match: {
                status: 'approved',
                paymentDate: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: { format: '%Y-%m-%d', date: '$paymentDate' }
                },
                revenue: { $sum: '$amount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);
};

// Static method to get payment method breakdown
paymentSchema.statics.getMethodBreakdown = async function () {
    return this.aggregate([
        { $match: { status: 'approved' } },
        {
            $group: {
                _id: '$paymentMethod',
                count: { $sum: 1 },
                total: { $sum: '$amount' }
            }
        }
    ]);
};

module.exports = mongoose.model('Payment', paymentSchema);
