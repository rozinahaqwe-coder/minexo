const express = require('express');
const miningController = require('../controllers/miningController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/claim-roi', authenticate, miningController.claimDailyROI);
router.get('/stats', authenticate, miningController.getMiningStats);
router.post('/transfer-to-main', authenticate, miningController.transferMinedToMain);

module.exports = router;