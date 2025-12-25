const mongoose = require('mongoose');

const lectureSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Lecture title is required'],
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    type: {
        type: String,
        enum: ['video', 'pdf', 'resource', 'quiz'],
        required: true
    },
    quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz'
    },
    fileUrl: {
        type: String,
        required: function () { return this.type !== 'quiz'; }
    },
    duration: {
        type: Number, // in seconds for videos
        default: 0
    },
    order: {
        type: Number,
        default: 0
    },
    isPreview: {
        type: Boolean,
        default: false // If true, anyone can view without enrollment
    }
}, {
    timestamps: true
});

// Index for sorting lectures
lectureSchema.index({ course: 1, order: 1 });

module.exports = mongoose.model('Lecture', lectureSchema);
