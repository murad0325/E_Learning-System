const mongoose = require('mongoose');

const pointHistorySchema = new mongoose.Schema({
    action: {
        type: String,
        required: true
    },
    points: {
        type: Number,
        required: true
    },
    details: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const gamificationProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    totalPoints: {
        type: Number,
        default: 0
    },
    level: {
        type: Number,
        default: 1
    },
    badges: [{
        badge: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Badge'
        },
        earnedAt: {
            type: Date,
            default: Date.now
        }
    }],
    pointHistory: [pointHistorySchema]
}, {
    timestamps: true
});

// Method to calculate level based on points
gamificationProfileSchema.methods.calculateLevel = function () {
    // Simple formula: Level = 1 + sqrt(points / 100)
    // Level 1: 0-99
    // Level 2: 100-399
    // Level 3: 400-899
    // etc.
    const newLevel = Math.floor(1 + Math.sqrt(this.totalPoints / 100));
    if (newLevel > this.level) {
        this.level = newLevel;
        return true; // Level up occurred
    }
    return false;
};

module.exports = mongoose.model('GamificationProfile', gamificationProfileSchema);
