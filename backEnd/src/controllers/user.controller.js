const User = require('../models/User.model');
const Skill = require('../models/Skill.model');
const { AppError } = require('../middlewares/error.middleware');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');
const { findMatches } = require('../utils/aiMatcher');

// @desc    Get all users
// @route   GET /api/users
// @access  Public
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, skill } = req.query;

    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { skillsWanted: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const users = await User.find(query)
      .populate('skillsOffered', 'title category level rating')
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ 'rating.average': -1 });

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Public
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('skillsOffered')
      .select('-password');

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const allowedUpdates = ['name', 'bio', 'skillsWanted', 'availability'];
    const updates = {};

    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update avatar
// @route   PUT /api/users/avatar
// @access  Private
const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please upload an image', 400));
    }

    const user = await User.findById(req.user._id);

    // Delete old avatar from Cloudinary
    if (user.avatar.publicId) {
      await deleteFromCloudinary(user.avatar.publicId);
    }

    // Upload new avatar
    const result = await uploadToCloudinary(req.file.path, 'skillswap/avatars');

    user.avatar = {
      url: result.url,
      publicId: result.publicId,
    };
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Avatar updated successfully',
      data: { avatar: user.avatar },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get AI skill matches
// @route   GET /api/users/matches
// @access  Private
const getMatches = async (req, res, next) => {
  try {
    const { limit = 10, minScore = 20 } = req.query;

    const matches = await findMatches(req.user._id, {
      limit: parseInt(limit),
      minScore: parseInt(minScore),
    });

    res.status(200).json({
      success: true,
      message: `Found ${matches.length} potential matches`,
      data: matches,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const Session = require('../models/Session.model');
    const Review = require('../models/Review.model');
    const Transaction = require('../models/Transaction.model');

    const userId = req.user._id;

    // Session stats
    const sessionsAsTeacher = await Session.countDocuments({
      teacherId: userId,
      status: 'completed',
    });

    const sessionsAsLearner = await Session.countDocuments({
      learnerId: userId,
      status: 'completed',
    });

    // Review stats
    const reviewsReceived = await Review.countDocuments({ revieweeId: userId });
    const reviewsGiven = await Review.countDocuments({ reviewerId: userId });

    // Credits earned/spent
    const transactions = await Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    const creditsEarned = transactions.find(t => t._id === 'earn')?.total || 0;
    const creditsSpent = transactions.find(t => t._id === 'spend')?.total || 0;

    // Skills count
    const skillsOffered = await Skill.countDocuments({ ownerId: userId });

    res.status(200).json({
      success: true,
      data: {
        sessions: {
          taught: sessionsAsTeacher,
          learned: sessionsAsLearner,
          total: sessionsAsTeacher + sessionsAsLearner,
        },
        reviews: {
          received: reviewsReceived,
          given: reviewsGiven,
        },
        credits: {
          current: req.user.credits,
          earned: creditsEarned,
          spent: Math.abs(creditsSpent),
        },
        skillsOffered,
        rating: req.user.rating,
        badges: req.user.badges.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUser,
  updateProfile,
  updateAvatar,
  getMatches,
  getStats,
};