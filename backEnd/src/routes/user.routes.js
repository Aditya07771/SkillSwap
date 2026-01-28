const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth.middleware');
const { uploadAvatar } = require('../middlewares/upload.middleware');
const {
  getUsers,
  getUser,
  updateProfile,
  updateAvatar,
  getMatches,
  getStats,
} = require('../controllers/user.controller');

router.get('/', getUsers);
router.get('/matches', protect, getMatches);
router.get('/stats', protect, getStats);
router.get('/:id', getUser);
router.put('/profile', protect, updateProfile);
router.put('/avatar', protect, uploadAvatar, updateAvatar);

module.exports = router;