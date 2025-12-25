const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Quiz title is required'],
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    questions: [{
        question: {
            type: String,
            required: true
        },
        type: {
            type: String,
            enum: ['mcq', 'text'],
            default: 'mcq'
        },
        options: [String], // For MCQ type
        correctAnswer: {
            type: String,
            required: true
        },
        points: {
            type: Number,
            default: 1
        }
    }],
    duration: {
        type: Number, // in minutes
        default: 30
    },
    passingScore: {
        type: Number, // percentage
        default: 60
    },
    maxAttempts: {
        type: Number,
        default: 3
    },
    isActive: {
        type: Boolean,
        default: true
    },
    scheduling: {
        enabled: {
            type: Boolean,
            default: false
        },
        startDate: {
            type: Date
        },
        endDate: {
            type: Date
        }
    }
}, {
    timestamps: true
});

// Method to calculate total points
quizSchema.methods.getTotalPoints = function () {
    return this.questions.reduce((sum, q) => sum + q.points, 0);
};

module.exports = mongoose.model('Quiz', quizSchema);
