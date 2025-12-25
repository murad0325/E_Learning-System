const express = require('express');
const { getMessages, getConversation, getMyConversations, getCommunityChannels, getAllConversations } = require('../controllers/chatController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.use(auth);

// Admin Routes
router.get('/admin/conversations', roleCheck('admin'), getAllConversations);

// General Routes

router.get('/messages/:conversationId', getMessages);
router.get('/conversation', getConversation);
router.get('/my-conversations', getMyConversations);
router.get('/community-channels', getCommunityChannels);

module.exports = router;
