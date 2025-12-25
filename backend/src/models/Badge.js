const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    icon: {
        type: String, // Icon name from a library like react-icons or a URL
        required: true
    },
    criteria: {
        type: {
            type: String,
            enum: ['lectures_completed', 'quizzes_passed', 'courses_completed', 'login_streak', 'points_earned'],
            required: true
        },
        threshold: {
            type: Number,
            required: true
        }
    },
    points: {
        type: Number, // Bonus points for earning this badge
        default: 50
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Badge', badgeSchema);
