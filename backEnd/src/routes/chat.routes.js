const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth.middleware');
const {
  getChatHistory,
  getUnreadCount,
  getRecentChats,
} = require('../controllers/chat.controller');

router.get('/unread', protect, getUnreadCount);
router.get('/recent', protect, getRecentChats);
router.get('/:sessionId', protect, getChatHistory);

module.exports = router;