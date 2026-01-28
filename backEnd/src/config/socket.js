const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const Message = require('../models/Message.model');

// Store online users
const onlineUsers = new Map();

const initializeSocket = (io) => {
  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🟢 User connected: ${socket.user.name} (${socket.id})`);

    // Add user to online users
    onlineUsers.set(socket.user._id.toString(), {
      socketId: socket.id,
      userId: socket.user._id,
      name: socket.user.name,
    });

    // Broadcast online users
    io.emit('onlineUsers', Array.from(onlineUsers.values()));

    // Join session room
    socket.on('joinRoom', (sessionId) => {
      socket.join(sessionId);
      console.log(`📌 ${socket.user.name} joined room: ${sessionId}`);
      socket.to(sessionId).emit('userJoined', {
        userId: socket.user._id,
        name: socket.user.name,
      });
    });

    // Leave session room
    socket.on('leaveRoom', (sessionId) => {
      socket.leave(sessionId);
      console.log(`📌 ${socket.user.name} left room: ${sessionId}`);
    });

    // Send message
    socket.on('sendMessage', async (data) => {
      try {
        const { sessionId, message } = data;

        // Save message to database
        const newMessage = await Message.create({
          sessionId,
          senderId: socket.user._id,
          message,
        });

        const populatedMessage = await Message.findById(newMessage._id)
          .populate('senderId', 'name avatar');

        // Emit to room
        io.to(sessionId).emit('receiveMessage', populatedMessage);
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      socket.to(data.sessionId).emit('userTyping', {
        userId: socket.user._id,
        name: socket.user.name,
        isTyping: data.isTyping,
      });
    });

    // Session accepted notification
    socket.on('sessionAccepted', (data) => {
      const learnerSocket = onlineUsers.get(data.learnerId);
      if (learnerSocket) {
        io.to(learnerSocket.socketId).emit('sessionAccepted', {
          sessionId: data.sessionId,
          teacherName: socket.user.name,
          message: `${socket.user.name} accepted your session request!`,
        });
      }
    });

    // Mark messages as read
    socket.on('markRead', async (data) => {
      try {
        await Message.updateMany(
          { 
            sessionId: data.sessionId, 
            senderId: { $ne: socket.user._id },
            read: false 
          },
          { read: true }
        );
        socket.to(data.sessionId).emit('messagesRead', {
          userId: socket.user._id,
          sessionId: data.sessionId,
        });
      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`🔴 User disconnected: ${socket.user.name}`);
      onlineUsers.delete(socket.user._id.toString());
      io.emit('onlineUsers', Array.from(onlineUsers.values()));
    });
  });
};

const getOnlineUsers = () => Array.from(onlineUsers.values());

module.exports = { initializeSocket, getOnlineUsers };