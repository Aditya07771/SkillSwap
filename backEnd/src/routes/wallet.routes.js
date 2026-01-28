const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth.middleware');
const {
  getBalance,
  getTransactions,
  getWalletSummary,
} = require('../controllers/wallet.controller');

router.get('/balance', protect, getBalance);
router.get('/transactions', protect, getTransactions);
router.get('/summary', protect, getWalletSummary);

module.exports = router;