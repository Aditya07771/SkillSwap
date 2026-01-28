const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['earn', 'spend', 'bonus', 'refund'],
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  reason: {
    type: String,
    required: true,
    enum: [
      'session_completed_teacher',
      'session_booked_learner',
      'signup_bonus',
      'referral_bonus',
      'session_cancelled_refund',
      'badge_reward',
      'admin_adjustment',
    ],
  },
  description: String,
  relatedSession: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
  },
  balanceAfter: {
    type: Number,
    required: true,
  },
}, {
  timestamps: true,
});

// Index for transaction history
transactionSchema.index({ userId: 1, createdAt: -1 });
transactionSchema.index({ type: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);