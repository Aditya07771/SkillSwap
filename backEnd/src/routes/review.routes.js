const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middlewares/auth.middleware');
const {
  createReview,
  getUserReviews,
  getSkillReviews,
} = require('../controllers/review.controller');

// Validation
const reviewValidation = [
  body('sessionId').notEmpty().withMessage('Session ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
];

// Routes
router.post('/', protect, reviewValidation, createReview);
router.get('/user/:userId', getUserReviews);
router.get('/skill/:skillId', getSkillReviews);

module.exports = router;