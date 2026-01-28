const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middlewares/auth.middleware');
const {
  createSession,
  getSessions,
  getSession,
  acceptSession,
  rejectSession,
  completeSession,
  cancelSession,
} = require('../controllers/session.controller');

// Validation
const sessionValidation = [
  body('skillId').notEmpty().withMessage('Skill ID is required'),
  body('scheduledAt').isISO8601().withMessage('Valid date is required'),
];

// Routes
router.get('/', protect, getSessions);
router.post('/', protect, sessionValidation, createSession);
router.get('/:id', protect, getSession);
router.put('/:id/accept', protect, acceptSession);
router.put('/:id/reject', protect, rejectSession);
router.put('/:id/complete', protect, completeSession);
router.put('/:id/cancel', protect, cancelSession);

module.exports = router;