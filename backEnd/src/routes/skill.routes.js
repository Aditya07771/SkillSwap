const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect, optionalAuth } = require('../middlewares/auth.middleware');
const {
  createSkill,
  getSkills,
  getSkill,
  updateSkill,
  deleteSkill,
  getSkillsByCategory,
  getMySkills,
} = require('../controllers/skill.controller');

// Validation
const skillValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('level').isIn(['beginner', 'intermediate', 'advanced', 'expert']),
  body('description').notEmpty().withMessage('Description is required'),
  body('creditCost').isInt({ min: 5, max: 500 }),
];

// Routes
router.get('/', optionalAuth, getSkills);
router.get('/my', protect, getMySkills);
router.get('/category/:category', getSkillsByCategory);
router.get('/:id', getSkill);
router.post('/', protect, skillValidation, createSkill);
router.put('/:id', protect, updateSkill);
router.delete('/:id', protect, deleteSkill);

module.exports = router;