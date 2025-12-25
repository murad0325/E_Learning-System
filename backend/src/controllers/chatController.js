const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// @desc    Get or create a conversation
// @route   GET /api/chat/conversation
// @access  Private
exports.getConversation = async (req, res, next) => {
    try {
        const { type, courseId, participantId, channelName } = req.query;
        let query = { type };

        if (type === 'course_group' || type === 'course_announcement') {
            if (!courseId) return res.status(400).json({ success: false, message: 'Course ID required' });
            query.course = courseId;
        } else if (type === 'private') {
            if (!participantId) return res.status(400).json({ success: false, message: 'Participant ID required' });
            // Check if conversation exists between these two users
            const existing = await Conversation.findOne({
                type: 'private',
                participants: { $all: [req.user.id, participantId] }
            });
            if (existing) {
                return res.status(200).json({ success: true, data: existing });
            }
            // Create new private chat
            const conversation = await Conversation.create({
                type: 'private',
                participants: [req.user.id, participantId]
            });
            return res.status(200).json({ success: true, data: conversation });

        } else if (type === 'community') {
            if (!channelName) return res.status(400).json({ success: false, message: 'Channel Name required' });
            query.channelName = channelName;
        }

        let conversation = await Conversation.findOne(query);

        if (!conversation) {
            // Create if it's a course group/announcement/community that doesn't exist yet
            if (['course_group', 'course_announcement', 'community'].includes(type)) {
                conversation = await Conversation.create({
                    type,
                    course: courseId,
                    channelName
                });
            }
        }

        res.status(200).json({
            success: true,
            data: conversation
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get messages for a conversation
// @route   GET /api/chat/messages/:conversationId
// @access  Private
exports.getMessages = async (req, res, next) => {
    try {
        const { conversationId } = req.params;
        const { limit = 50 } = req.query;

        // Verify access (TODO: strict check based on enrollment/participants)
        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }

        const messages = await Message.find({ conversation: conversationId })
            .populate('user', 'name profile')
            .sort({ createdAt: -1 })
            .limit(parseInt(limit));

        res.status(200).json({
            success: true,
            data: messages.reverse()
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get my private conversations
// @route   GET /api/chat/my-conversations
// @access  Private
exports.getMyConversations = async (req, res, next) => {
    try {
        const conversations = await Conversation.find({
            type: 'private',
            participants: req.user.id
        })
            .populate('participants', 'name profile.avatar')
            .populate('lastMessage')
            .sort({ updatedAt: -1 });

        res.status(200).json({
            success: true,
            data: conversations
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get available community channels
// @route   GET /api/chat/community-channels
// @access  Private
exports.getCommunityChannels = async (req, res, next) => {
    try {
        // Define default channels
        const channels = ['General', 'Tech Support', 'Announcements', 'Introductions'];

        // Ensure they exist in DB
        for (const channel of channels) {
            await Conversation.findOneAndUpdate(
                { type: 'community', channelName: channel },
                { type: 'community', channelName: channel },
                { upsert: true }
            );
        }

        const conversations = await Conversation.find({ type: 'community' });

        res.status(200).json({
            success: true,
            data: conversations
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all conversations (Admin)
// @route   GET /api/chat/admin/conversations
// @access  Private (Admin)
exports.getAllConversations = async (req, res, next) => {
    try {
        const conversations = await Conversation.find()
            .populate('lastMessage')
            .populate('course', 'title')
            .populate('participants', 'name email')
            .sort({ updatedAt: -1 })
            .limit(100);

        res.status(200).json({
            success: true,
            data: conversations
        });
    } catch (error) {
        next(error);
    }
};
