require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const http = require('http');
const { Server } = require('socket.io');
const Message = require('./src/models/Message');
const Conversation = require('./src/models/Conversation');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:5173',
      'http://localhost:5174',
      process.env.FRONTEND_URL
    ].filter(Boolean),
    methods: ["GET", "POST"]
  }
});

// Socket.io Logic
io.on('connection', (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // Join a conversation room (works for Course, Private, and Community)
  socket.on('join_room', (conversationId) => {
    socket.join(conversationId);
    console.log(`User ${socket.id} joined conversation: ${conversationId}`);
  });

  socket.on('send_message', async (data) => {
    // data: { conversationId, userId, text, isAnnouncement }
    try {
      const { conversationId, userId, text, isAnnouncement } = data;


      // 1. Create Message
      const newMessage = await Message.create({
        conversation: conversationId,
        user: userId,
        text: text,
        isAnnouncement: isAnnouncement || false
      });

      // 2. Update Conversation (lastMessage, updatedAt)
      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: newMessage._id,
        updatedAt: Date.now()
      });

      // 3. Populate user info for real-time broadcast
      const populatedMessage = await newMessage.populate('user', 'name profile');

      // 4. Broadcast to room
      io.to(conversationId).emit('receive_message', populatedMessage);

    } catch (error) {
      console.error('Error in send_message:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User Disconnected', socket.id);
  });
});

// Connect to MongoDB
connectDB();

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
