const mongoose = require('mongoose');

const payoutRequestSchema = new mongoose.Schema({
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [10, 'Minimum payout amount is ৳10']
    },
    paymentMethod: {
        type: String,
        required: true,
        enum: ['bkash', 'nagad', 'rocket', 'bank']
    },
    accountNumber: {
        type: String,
        required: true
    },
    accountName: {
        type: String,
        required: true
    },
    // For bank transfers
    bankName: {
        type: String
    },
    branchName: {
        type: String
    },
    routingNumber: {
        type: String
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'completed'],
        default: 'pending'
    },
    notes: {
        type: String
    },
    processedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    processedAt: {
        type: Date
    },
    transactionId: {
        type: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('PayoutRequest', payoutRequestSchema);
