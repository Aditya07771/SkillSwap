const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true,
  },
  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  revieweeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  skillId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true,
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    maxlength: [500, 'Comment cannot exceed 500 characters'],
  },
  helpful: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// One review per session per user
reviewSchema.index({ sessionId: 1, reviewerId: 1 }, { unique: true });

// Update user and skill rating after review
reviewSchema.statics.calculateRatings = async function(revieweeId, skillId) {
  const User = require('./User.model');
  const Skill = require('./Skill.model');

  // Calculate user rating
  const userStats = await this.aggregate([
    { $match: { revieweeId } },
    {
      $group: {
        _id: '$revieweeId',
        averageRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (userStats.length > 0) {
    await User.findByIdAndUpdate(revieweeId, {
      'rating.average': Math.round(userStats[0].averageRating * 10) / 10,
      'rating.count': userStats[0].count,
    });
  }

  // Calculate skill rating
  const skillStats = await this.aggregate([
    { $match: { skillId } },
    {
      $group: {
        _id: '$skillId',
        averageRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (skillStats.length > 0) {
    await Skill.findByIdAndUpdate(skillId, {
      'rating.average': Math.round(skillStats[0].averageRating * 10) / 10,
      'rating.count': skillStats[0].count,
    });
  }
};

reviewSchema.post('save', function() {
  this.constructor.calculateRatings(this.revieweeId, this.skillId);
});

module.exports = mongoose.model('Review', reviewSchema);