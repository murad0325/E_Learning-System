const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
        unique: true
    },
    pageViews: {
        type: Number,
        default: 0
    },
    uniqueVisitors: {
        type: Number,
        default: 0
    },
    activeUsers: {
        type: Number,
        default: 0
    },
    newSignups: {
        type: Number,
        default: 0
    },
    courseEnrollments: {
        type: Number,
        default: 0
    },
    courseCompletions: {
        type: Number,
        default: 0
    },
    revenue: {
        type: Number,
        default: 0
    },
    topCourses: [{
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course'
        },
        views: Number,
        enrollments: Number
    }],
    deviceStats: {
        desktop: { type: Number, default: 0 },
        mobile: { type: Number, default: 0 },
        tablet: { type: Number, default: 0 }
    }
}, {
    timestamps: true
});

// Index for date range queries
analyticsSchema.index({ date: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
