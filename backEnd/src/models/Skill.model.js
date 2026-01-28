const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Skill title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'programming',
      'design',
      'music',
      'language',
      'fitness',
      'cooking',
      'business',
      'photography',
      'writing',
      'marketing',
      'other',
    ],
  },
  level: {
    type: String,
    required: [true, 'Skill level is required'],
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
  },
  creditCost: {
    type: Number,
    required: [true, 'Credit cost is required'],
    min: [5, 'Minimum credit cost is 5'],
    max: [500, 'Maximum credit cost is 500'],
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    count: {
      type: Number,
      default: 0,
    },
  },
  tags: [{
    type: String,
    trim: true,
  }],
  duration: {
    type: Number,
    default: 60,
    min: 15,
    max: 180,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  sessionCount: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// Index for search
skillSchema.index({ title: 'text', description: 'text', tags: 'text' });
skillSchema.index({ category: 1, level: 1 });
skillSchema.index({ ownerId: 1 });

module.exports = mongoose.model('Skill', skillSchema);