const mongoose = require('mongoose');

const dripScheduleSchema = new mongoose.Schema({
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
    releaseType: {
        type: String,
        enum: ['date', 'days_after_enrollment'],
        required: true
    },
    releaseDate: {
        type: Date,
        required: function () {
            return this.releaseType === 'date';
        }
    },
    releaseDays: {
        type: Number,
        required: function () {
            return this.releaseType === 'days_after_enrollment';
        }
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for faster queries
dripScheduleSchema.index({ course: 1, lecture: 1 });
dripScheduleSchema.index({ releaseDate: 1 });

module.exports = mongoose.model('DripSchedule', dripScheduleSchema);
