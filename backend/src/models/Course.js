const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Course title is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Course description is required']
    },
    thumbnail: {
        type: String,
        default: ''
    },
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    price: {
        type: Number,
        default: 0
    },
    level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'beginner'
    },
    status: {
        type: String,
        enum: ['draft', 'pending', 'approved', 'rejected', 'archived'],
        default: 'pending'
    },
    visibility: {
        type: String,
        enum: ['public', 'private', 'unlisted'],
        default: 'public'
    },
    archivedAt: {
        type: Date,
        default: null
    },
    archivedReason: {
        type: String,
        default: ''
    },
    contentVersion: {
        type: Number,
        default: 1
    },
    contentFlags: [{
        flaggedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reason: String,
        type: {
            type: String,
            enum: ['copyright', 'inappropriate', 'quality', 'other']
        },
        resolved: {
            type: Boolean,
            default: false
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    enrollmentCount: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    reviews: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        comment: String,
        createdAt: {
            type: Date,
            default: Date.now
        },
        reply: String,
        repliedAt: Date
    }],
    duration: {
        type: Number, // in minutes
        default: 0
    },
    language: {
        type: String,
        default: 'English'
    },
    dripContent: {
        enabled: {
            type: Boolean,
            default: false
        },
        scheduleType: {
            type: String,
            enum: ['sequential', 'date_based'],
            default: 'sequential'
        }
    },
    requirements: [String],
    learningOutcomes: [String]
}, {
    timestamps: true
});

// Calculate average rating
courseSchema.methods.calculateAverageRating = function () {
    if (this.reviews.length === 0) {
        this.rating = 0;
    } else {
        const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
        this.rating = (sum / this.reviews.length).toFixed(1);
    }
};

module.exports = mongoose.model('Course', courseSchema);
