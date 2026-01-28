const Review = require('../models/Review.model');
const Session = require('../models/Session.model');
const { AppError } = require('../middlewares/error.middleware');

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { sessionId, rating, comment } = req.body;

    const session = await Session.findById(sessionId);

    if (!session) {
      return next(new AppError('Session not found', 404));
    }

    if (session.status !== 'completed') {
      return next(new AppError('Can only review completed sessions', 400));
    }

    // Determine who is being reviewed
    const isLearner = session.learnerId.toString() === req.user._id.toString();
    const isTeacher = session.teacherId.toString() === req.user._id.toString();

    if (!isLearner && !isTeacher) {
      return next(new AppError('Not authorized to review this session', 403));
    }

    const revieweeId = isLearner ? session.teacherId : session.learnerId;

    // Check if already reviewed
    const existingReview = await Review.findOne({
      sessionId,
      reviewerId: req.user._id,
    });

    if (existingReview) {
      return next(new AppError('You have already reviewed this session', 400));
    }

    const review = await Review.create({
      sessionId,
      reviewerId: req.user._id,
      revieweeId,
      skillId: session.skillId,
      rating,
      comment,
    });

    const populatedReview = await Review.findById(review._id)
      .populate('reviewerId', 'name avatar')
      .populate('revieweeId', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: populatedReview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a user
// @route   GET /api/reviews/user/:userId
// @access  Public
const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ revieweeId: req.params.userId })
      .populate('reviewerId', 'name avatar')
      .populate('skillId', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a skill
// @route   GET /api/reviews/skill/:skillId
// @access  Public
const getSkillReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ skillId: req.params.skillId })
      .populate('reviewerId', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getUserReviews,
  getSkillReviews,
};