const express = require('express');
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/deposit', authenticate, paymentController.createDeposit);
router.post('/deposit-confirm', authenticate, paymentController.confirmDeposit);
router.post('/withdraw', authenticate, paymentController.createWithdrawal);

module.exports = router;