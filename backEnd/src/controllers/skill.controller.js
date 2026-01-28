const Skill = require('../models/Skill.model');
const User = require('../models/User.model');
const { AppError } = require('../middlewares/error.middleware');

// @desc    Create skill
// @route   POST /api/skills
// @access  Private
const createSkill = async (req, res, next) => {
  try {
    const { title, category, level, description, creditCost, tags, duration } = req.body;

    const skill = await Skill.create({
      title,
      category,
      level,
      description,
      creditCost,
      tags,
      duration,
      ownerId: req.user._id,
    });

    // Add skill to user's offered skills
    await User.findByIdAndUpdate(req.user._id, {
      $push: { skillsOffered: skill._id },
    });

    res.status(201).json({
      success: true,
      message: 'Skill created successfully',
      data: skill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all skills
// @route   GET /api/skills
// @access  Public
const getSkills = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      level,
      minCredits,
      maxCredits,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    // Build query
    const query = { isActive: true };

    if (search) {
      query.$text = { $search: search };
    }

    if (category) {
      query.category = category;
    }

    if (level) {
      query.level = level;
    }

    if (minCredits || maxCredits) {
      query.creditCost = {};
      if (minCredits) query.creditCost.$gte = parseInt(minCredits);
      if (maxCredits) query.creditCost.$lte = parseInt(maxCredits);
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const skills = await Skill.find(query)
      .populate('ownerId', 'name avatar rating')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Skill.countDocuments(query);

    res.status(200).json({
      success: true,
      data: skills,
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

// @desc    Get single skill
// @route   GET /api/skills/:id
// @access  Public
const getSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id)
      .populate('ownerId', 'name avatar rating bio badges availability');

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    res.status(200).json({
      success: true,
      data: skill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update skill
// @route   PUT /api/skills/:id
// @access  Private (Owner only)
const updateSkill = async (req, res, next) => {
  try {
    let skill = await Skill.findById(req.params.id);

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    // Check ownership
    if (skill.ownerId.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to update this skill', 403));
    }

    const allowedUpdates = ['title', 'category', 'level', 'description', 'creditCost', 'tags', 'duration', 'isActive'];
    const updates = {};

    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    skill = await Skill.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      data: skill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete skill
// @route   DELETE /api/skills/:id
// @access  Private (Owner only)
const deleteSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    // Check ownership
    if (skill.ownerId.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to delete this skill', 403));
    }

    await skill.deleteOne();

    // Remove from user's skills
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { skillsOffered: skill._id },
    });

    res.status(200).json({
      success: true,
      message: 'Skill deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get skills by category
// @route   GET /api/skills/category/:category
// @access  Public
const getSkillsByCategory = async (req, res, next) => {
  try {
    const skills = await Skill.find({
      category: req.params.category,
      isActive: true,
    })
      .populate('ownerId', 'name avatar rating')
      .sort({ 'rating.average': -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      count: skills.length,
      data: skills,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my skills
// @route   GET /api/skills/my
// @access  Private
const getMySkills = async (req, res, next) => {
  try {
    const skills = await Skill.find({ ownerId: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: skills.length,
      data: skills,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSkill,
  getSkills,
  getSkill,
  updateSkill,
  deleteSkill,
  getSkillsByCategory,
  getMySkills,
};