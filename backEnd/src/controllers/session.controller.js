const Session = require('../models/Session.model');
const Skill = require('../models/Skill.model');
const User = require('../models/User.model');
const Transaction = require('../models/Transaction.model');
const { AppError } = require('../middlewares/error.middleware');

// @desc    Create session request
// @route   POST /api/sessions
// @access  Private
const createSession = async (req, res, next) => {
  try {
    const { skillId, scheduledAt, notes } = req.body;

    // Get skill details
    const skill = await Skill.findById(skillId).populate('ownerId');

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    // Check if user has enough credits
    if (req.user.credits < skill.creditCost) {
      return next(new AppError(`Insufficient credits. You need ${skill.creditCost} credits`, 400));
    }

    // Can't book your own skill
    if (skill.ownerId._id.toString() === req.user._id.toString()) {
      return next(new AppError('Cannot book your own skill', 400));
    }

    // Check for duplicate pending sessions
    const existingSession = await Session.findOne({
      learnerId: req.user._id,
      skillId,
      status: 'pending',
    });

    if (existingSession) {
      return next(new AppError('You already have a pending request for this skill', 400));
    }

    // Create session
    const session = await Session.create({
      learnerId: req.user._id,
      teacherId: skill.ownerId._id,
      skillId,
      scheduledAt: new Date(scheduledAt),
      creditsCost: skill.creditCost,
      duration: skill.duration,
      notes: { learner: notes },
    });

    const populatedSession = await Session.findById(session._id)
      .populate('learnerId', 'name avatar')
      .populate('teacherId', 'name avatar')
      .populate('skillId', 'title category');

    res.status(201).json({
      success: true,
      message: 'Session request sent successfully',
      data: populatedSession,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all sessions (for current user)
// @route   GET /api/sessions
// @access  Private
const getSessions = async (req, res, next) => {
  try {
    const { role = 'all', status } = req.query;

    let query = {
      $or: [{ learnerId: req.user._id }, { teacherId: req.user._id }],
    };

    if (role === 'learner') {
      query = { learnerId: req.user._id };
    } else if (role === 'teacher') {
      query = { teacherId: req.user._id };
    }

    if (status) {
      query.status = status;
    }

    const sessions = await Session.find(query)
      .populate('learnerId', 'name avatar rating')
      .populate('teacherId', 'name avatar rating')
      .populate('skillId', 'title category level creditCost')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single session
// @route   GET /api/sessions/:id
// @access  Private
const getSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('learnerId', 'name avatar rating bio')
      .populate('teacherId', 'name avatar rating bio')
      .populate('skillId');

    if (!session) {
      return next(new AppError('Session not found', 404));
    }

    // Check if user is part of this session
    if (
      session.learnerId._id.toString() !== req.user._id.toString() &&
      session.teacherId._id.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('Not authorized to view this session', 403));
    }

    res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept session request
// @route   PUT /api/sessions/:id/accept
// @access  Private (Teacher only)
const acceptSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return next(new AppError('Session not found', 404));
    }

    // Check if user is the teacher
    if (session.teacherId.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the teacher can accept this session', 403));
    }

    if (session.status !== 'pending') {
      return next(new AppError(`Session is already ${session.status}`, 400));
    }

    // Deduct credits from learner
    const learner = await User.findById(session.learnerId);
    
    if (learner.credits < session.creditsCost) {
      return next(new AppError('Learner has insufficient credits', 400));
    }

    learner.credits -= session.creditsCost;
    await learner.save();

    // Create spend transaction
    await Transaction.create({
      userId: learner._id,
      type: 'spend',
      amount: -session.creditsCost,
      reason: 'session_booked_learner',
      description: `Booked session for skill`,
      relatedSession: session._id,
      balanceAfter: learner.credits,
    });

    // Update session status
    session.status = 'accepted';
    session.notes.teacher = req.body.notes || '';
    session.meetingLink = req.body.meetingLink || '';
    await session.save();

    const populatedSession = await Session.findById(session._id)
      .populate('learnerId', 'name avatar')
      .populate('teacherId', 'name avatar')
      .populate('skillId', 'title');

    res.status(200).json({
      success: true,
      message: 'Session accepted successfully',
      data: populatedSession,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject session request
// @route   PUT /api/sessions/:id/reject
// @access  Private (Teacher only)
const rejectSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return next(new AppError('Session not found', 404));
    }

    if (session.teacherId.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the teacher can reject this session', 403));
    }

    if (session.status !== 'pending') {
      return next(new AppError(`Session is already ${session.status}`, 400));
    }

    session.status = 'rejected';
    session.cancelReason = req.body.reason || 'No reason provided';
    await session.save();

    res.status(200).json({
      success: true,
      message: 'Session rejected',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete session
// @route   PUT /api/sessions/:id/complete
// @access  Private (Both parties)
const completeSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return next(new AppError('Session not found', 404));
    }

    // Check if user is part of session
    const isTeacher = session.teacherId.toString() === req.user._id.toString();
    const isLearner = session.learnerId.toString() === req.user._id.toString();

    if (!isTeacher && !isLearner) {
      return next(new AppError('Not authorized', 403));
    }

    if (session.status !== 'accepted') {
      return next(new AppError('Session must be accepted before completion', 400));
    }

    // Transfer credits to teacher
    const teacher = await User.findById(session.teacherId);
    teacher.credits += session.creditsCost;
    await teacher.save();

    // Create earn transaction
    await Transaction.create({
      userId: teacher._id,
      type: 'earn',
      amount: session.creditsCost,
      reason: 'session_completed_teacher',
      description: `Completed teaching session`,
      relatedSession: session._id,
      balanceAfter: teacher.credits,
    });

    // Update session
    session.status = 'completed';
    session.completedAt = new Date();
    await session.save();

    // Update skill session count
    await Skill.findByIdAndUpdate(session.skillId, {
      $inc: { sessionCount: 1 },
    });

    // Check for badge awards
    await checkAndAwardBadges(teacher._id);

    const populatedSession = await Session.findById(session._id)
      .populate('learnerId', 'name avatar')
      .populate('teacherId', 'name avatar')
      .populate('skillId', 'title');

    res.status(200).json({
      success: true,
      message: 'Session completed! Credits transferred to teacher.',
      data: populatedSession,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel session
// @route   PUT /api/sessions/:id/cancel
// @access  Private
const cancelSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return next(new AppError('Session not found', 404));
    }

    // Check if user is part of session
    const isTeacher = session.teacherId.toString() === req.user._id.toString();
    const isLearner = session.learnerId.toString() === req.user._id.toString();

    if (!isTeacher && !isLearner) {
      return next(new AppError('Not authorized', 403));
    }

    if (['completed', 'cancelled'].includes(session.status)) {
      return next(new AppError(`Session is already ${session.status}`, 400));
    }

    // Refund credits if session was accepted
    if (session.status === 'accepted') {
      const learner = await User.findById(session.learnerId);
      learner.credits += session.creditsCost;
      await learner.save();

      await Transaction.create({
        userId: learner._id,
        type: 'refund',
        amount: session.creditsCost,
        reason: 'session_cancelled_refund',
        description: 'Session cancelled - credits refunded',
        relatedSession: session._id,
        balanceAfter: learner.credits,
      });
    }

    session.status = 'cancelled';
    session.cancelledAt = new Date();
    session.cancelReason = req.body.reason || 'No reason provided';
    await session.save();

    res.status(200).json({
      success: true,
      message: 'Session cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to award badges
const checkAndAwardBadges = async (userId) => {
  const user = await User.findById(userId);
  const sessionsCompleted = await Session.countDocuments({
    teacherId: userId,
    status: 'completed',
  });

  const badges = [];

  if (sessionsCompleted >= 1 && !user.badges.find(b => b.name === 'First Session')) {
    badges.push({ name: 'First Session', icon: '🎯' });
  }
  if (sessionsCompleted >= 10 && !user.badges.find(b => b.name === 'Rising Star')) {
    badges.push({ name: 'Rising Star', icon: '⭐' });
  }
  if (sessionsCompleted >= 50 && !user.badges.find(b => b.name === 'Expert Teacher')) {
    badges.push({ name: 'Expert Teacher', icon: '🏆' });
  }

  if (badges.length > 0) {
    user.badges.push(...badges);
    await user.save();
  }
};

module.exports = {
  createSession,
  getSessions,
  getSession,
  acceptSession,
  rejectSession,
  completeSession,
  cancelSession,
};