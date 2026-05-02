const User = require('../models/User');
const MiningLog = require('../models/MiningLog');
const { calculateDailyEarnings } = require('../utils/miningCalculator');

exports.claimDailyROI = async (req, res) => {
  try {
    const userID = req.userID;

    // Get user
    const user = await User.findById(userID);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.activePlan) {
      return res.status(400).json({ error: 'No active mining plan' });
    }

    // Check if already claimed today
    const now = new Date();
    const lastClaim = user.activePlan.lastClaimDate
      ? new Date(user.activePlan.lastClaimDate)
      : null;

    if (lastClaim && lastClaim.toDateString() === now.toDateString()) {
      return res.status(400).json({ error: 'Already claimed ROI today' });
    }

    // Check if plan is still active
    if (now > new Date(user.activePlan.endDate)) {
      user.activePlan = null;
      await user.save();
      return res.status(400).json({ error: 'Mining plan has expired' });
    }

    // Calculate daily earnings
    const dailyEarnings = calculateDailyEarnings(
      user.activePlan.amount,
      user.activePlan.dailyROI
    );

    // Update user balance
    user.minedBalance += dailyEarnings;
    user.activePlan.lastClaimDate = now;
    user.activePlan.claimedToday = true;

    // Create mining log
    const log = new MiningLog({
      userID,
      planName: user.activePlan.planName,
      miningPower: user.activePlan.miningPower,
      dailyEarnings,
      claimed: true,
      claimedAt: now,
    });

    await log.save();
    await user.save();

    res.json({
      message: 'ROI claimed successfully',
      dailyEarnings,
      minedBalance: user.minedBalance,
      mainBalance: user.mainBalance,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMiningStats = async (req, res) => {
  try {
    const userID = req.userID;

    // Get user
    const user = await User.findById(userID);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get mining logs
    const logs = await MiningLog.find({ userID }).sort({ date: -1 }).limit(30);

    res.json({
      activePlan: user.activePlan,
      minedBalance: user.minedBalance,
      mainBalance: user.mainBalance,
      totalEarned: logs.reduce((sum, log) => sum + log.dailyEarnings, 0),
      logs,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.transferMinedToMain = async (req, res) => {
  try {
    const userID = req.userID;

    // Get user
    const user = await User.findById(userID);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.minedBalance === 0) {
      return res.status(400).json({ error: 'No mined balance to transfer' });
    }

    const transferAmount = user.minedBalance;
    user.mainBalance += transferAmount;
    user.minedBalance = 0;

    await user.save();

    res.json({
      message: 'Mined balance transferred to main balance',
      mainBalance: user.mainBalance,
      minedBalance: user.minedBalance,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};