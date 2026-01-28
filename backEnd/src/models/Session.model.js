const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  learnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  skillId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'completed', 'cancelled', 'rejected'],
    default: 'pending',
  },
  scheduledAt: {
    type: Date,
    required: [true, 'Session date/time is required'],
  },
  duration: {
    type: Number,
    default: 60,
  },
  creditsCost: {
    type: Number,
    required: true,
  },
  notes: {
    learner: String,
    teacher: String,
  },
  meetingLink: String,
  completedAt: Date,
  cancelledAt: Date,
  cancelReason: String,
}, {
  timestamps: true,
});

// Prevent self-sessions
sessionSchema.pre('save', function(next) {
  if (this.learnerId.toString() === this.teacherId.toString()) {
    return next(new Error('Cannot book a session with yourself'));
  }
  next();
});

// Index for efficient queries
sessionSchema.index({ learnerId: 1, status: 1 });
sessionSchema.index({ teacherId: 1, status: 1 });
sessionSchema.index({ scheduledAt: 1 });

module.exports = mongoose.model('Session', sessionSchema);