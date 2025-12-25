const mongoose = require('mongoose');

const videoProgressSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    lecture: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lecture',
        required: true
    },
    lastPosition: {
        type: Number,
        default: 0,
        comment: 'Last watched position in seconds'
    },
    maxPosition: {
        type: Number,
        default: 0,
        comment: 'Furthest position reached in seconds'
    },
    watchHistory: [{
        start: Number,
        end: Number,
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],
    totalWatchTime: {
        type: Number,
        default: 0,
        comment: 'Total time spent watching in seconds (cumulative)'
    },
    completed: {
        type: Boolean,
        default: false
    },
    lastWatchedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Compound index for efficient querying
videoProgressSchema.index({ user: 1, lecture: 1 }, { unique: true });
videoProgressSchema.index({ course: 1 });

module.exports = mongoose.model('VideoProgress', videoProgressSchema);
