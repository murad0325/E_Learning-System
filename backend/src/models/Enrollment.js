const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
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
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    completedLectures: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lecture'
    }],
    watchTime: {
        type: Number, // in seconds
        default: 0
    },
    lastAccessedAt: {
        type: Date,
        default: Date.now
    },
    enrolledAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date
    },
    certificateIssued: {
        type: Boolean,
        default: false
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'completed'
    },
    paymentMethod: {
        type: String,
        default: 'free'
    },
    transactionId: {
        type: String
    },
    paymentDate: {
        type: Date
    }
}, {
    timestamps: true
});

// Ensure unique enrollment per student per course
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

// Method to calculate progress
enrollmentSchema.methods.calculateProgress = async function () {
    const Lecture = mongoose.model('Lecture');
    const totalLectures = await Lecture.countDocuments({ course: this.course });

    if (totalLectures === 0) {
        this.progress = 0;
    } else {
        this.progress = Math.round((this.completedLectures.length / totalLectures) * 100);
    }

    // Mark as completed if 100%
    if (this.progress === 100 && !this.completedAt) {
        this.completedAt = new Date();
    }
};

module.exports = mongoose.model('Enrollment', enrollmentSchema);
