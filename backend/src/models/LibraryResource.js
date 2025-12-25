const mongoose = require('mongoose');

const libraryResourceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Resource title is required'],
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    fileUrl: {
        type: String,
        required: [true, 'File URL is required']
    },
    fileType: {
        type: String,
        enum: ['pdf', 'doc', 'ppt', 'video', 'image', 'other'],
        required: true
    },
    fileSize: {
        type: Number, // in bytes
        default: 0
    },
    category: {
        type: String,
        default: 'General'
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    downloads: {
        type: Number,
        default: 0
    },
    isPublic: {
        type: Boolean,
        default: true
    },
    tags: [String]
}, {
    timestamps: true
});

module.exports = mongoose.model('LibraryResource', libraryResourceSchema);
