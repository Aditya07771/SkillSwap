const Transaction = require('../models/Transaction.model');
const User = require('../models/User.model');
const { AppError } = require('../middlewares/error.middleware');

// @desc    Get wallet balance
// @route   GET /api/wallet/balance
// @access  Private
const getBalance = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('credits');

    res.status(200).json({
      success: true,
      data: {
        credits: user.credits,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get transaction history
// @route   GET /api/wallet/transactions
// @access  Private
const getTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, type } = req.query;

    const query = { userId: req.user._id };

    if (type) {
      query.type = type;
    }

    const transactions = await Transaction.find(query)
      .populate('relatedSession', 'skillId scheduledAt')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      data: transactions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get wallet summary
// @route   GET /api/wallet/summary
// @access  Private
const getWalletSummary = async (req, res, next) => {
  try {
    const summary = await Transaction.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const formattedSummary = {
      earned: 0,
      spent: 0,
      bonus: 0,
      refunds: 0,
      currentBalance: req.user.credits,
    };

    summary.forEach((item) => {
      if (item._id === 'earn') formattedSummary.earned = item.total;
      if (item._id === 'spend') formattedSummary.spent = Math.abs(item.total);
      if (item._id === 'bonus') formattedSummary.bonus = item.total;
      if (item._id === 'refund') formattedSummary.refunds = item.total;
    });

    res.status(200).json({
      success: true,
      data: formattedSummary,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBalance,
  getTransactions,
  getWalletSummary,
};