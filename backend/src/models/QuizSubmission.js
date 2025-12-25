const mongoose = require('mongoose');

const quizSubmissionSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true
    },
    answers: {
        type: Map,
        of: String // questionId: answer
    },
    score: {
        type: Number,
        default: 0
    },
    totalPoints: {
        type: Number,
        required: true
    },
    percentage: {
        type: Number,
        default: 0
    },
    passed: {
        type: Boolean,
        default: false
    },
    attemptNumber: {
        type: Number,
        default: 1
    },
    timeSpent: {
        type: Number, // in seconds
        default: 0
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('QuizSubmission', quizSubmissionSchema);
