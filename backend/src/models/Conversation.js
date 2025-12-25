const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['course_group', 'course_announcement', 'private', 'community'],
        required: true
    },
    // For course-related chats
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    },
    // For private chats
    participants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    // For community chats
    channelName: {
        type: String, // e.g., 'general', 'tech-support', 'announcements'
        trim: true
    },
    lastMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message'
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

// Ensure unique private conversation between two users
conversationSchema.index({ type: 1, participants: 1 });

module.exports = mongoose.model('Conversation', conversationSchema);
