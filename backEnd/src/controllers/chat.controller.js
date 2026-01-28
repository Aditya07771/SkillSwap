const Message = require('../models/Message.model');
const Session = require('../models/Session.model');
const { AppError } = require('../middlewares/error.middleware');

// @desc    Get chat history for a session
// @route   GET /api/chat/:sessionId
// @access  Private
const getChatHistory = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verify user is part of the session
    const session = await Session.findById(sessionId);

    if (!session) {
      return next(new AppError('Session not found', 404));
    }

    const isParticipant =
      session.learnerId.toString() === req.user._id.toString() ||
      session.teacherId.toString() === req.user._id.toString();

    if (!isParticipant) {
      return next(new AppError('Not authorized to view this chat', 403));
    }

    const messages = await Message.find({ sessionId })
      .populate('senderId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Message.countDocuments({ sessionId });

    // Mark messages as read
    await Message.updateMany(
      {
        sessionId,
        senderId: { $ne: req.user._id },
        read: false,
      },
      { read: true, readAt: new Date() }
    );

    res.status(200).json({
      success: true,
      data: messages.reverse(),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalMessages: total,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get unread message count
// @route   GET /api/chat/unread
// @access  Private
const getUnreadCount = async (req, res, next) => {
  try {
    // Get all sessions user is part of
    const sessions = await Session.find({
      $or: [{ learnerId: req.user._id }, { teacherId: req.user._id }],
      status: { $in: ['accepted', 'completed'] },
    }).select('_id');

    const sessionIds = sessions.map(s => s._id);

    const unreadCount = await Message.countDocuments({
      sessionId: { $in: sessionIds },
      senderId: { $ne: req.user._id },
      read: false,
    });

    res.status(200).json({
      success: true,
      data: { unreadCount },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent chats
// @route   GET /api/chat/recent
// @access  Private
const getRecentChats = async (req, res, next) => {
  try {
    const sessions = await Session.find({
      $or: [{ learnerId: req.user._id }, { teacherId: req.user._id }],
      status: { $in: ['accepted', 'completed'] },
    })
      .populate('learnerId', 'name avatar')
      .populate('teacherId', 'name avatar')
      .populate('skillId', 'title')
      .sort({ updatedAt: -1 })
      .limit(10);

    // Get last message and unread count for each session
    const chatsWithDetails = await Promise.all(
      sessions.map(async (session) => {
        const lastMessage = await Message.findOne({ sessionId: session._id })
          .sort({ createdAt: -1 })
          .select('message createdAt senderId');

        const unreadCount = await Message.countDocuments({
          sessionId: session._id,
          senderId: { $ne: req.user._id },
          read: false,
        });

        const otherUser =
          session.learnerId._id.toString() === req.user._id.toString()
            ? session.teacherId
            : session.learnerId;

        return {
          sessionId: session._id,
          skill: session.skillId,
          otherUser,
          lastMessage,
          unreadCount,
          status: session.status,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: chatsWithDetails,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getChatHistory,
  getUnreadCount,
  getRecentChats,
};