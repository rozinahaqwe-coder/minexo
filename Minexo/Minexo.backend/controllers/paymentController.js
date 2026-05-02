const { createInvoice } = require('../utils/oxapayAPI');
const User = require('../models/User');
const Referral = require('../models/Referral');
const { getPlanByAmount, calculateMiningPower, calculateDailyEarnings } = require('../utils/miningCalculator');
const { v4: uuidv4 } = require('uuid');

exports.createDeposit = async (req, res) => {
  try {
    const { amount } = req.body;
    const userID = req.userID;

    // Validate amount
    if (amount < 1) {
      return res.status(400).json({ error: 'Minimum deposit is $1' });
    }

    // Get user
    const user = await User.findById(userID);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Validate plan
    const plan = getPlanByAmount(amount);
    if (!plan) {
      return res.status(400).json({ error: 'Invalid deposit amount for any plan' });
    }

    const orderID = `ORD-${userID}-${Date.now()}`;
    const returnURL = `${process.env.FRONTEND_URL}/deposit-success?orderID=${orderID}`;
    const description = `Minexo Mining Deposit - ${plan.planName} Plan`;

    // Create invoice via Oxapay
    const invoice = await createInvoice(amount, orderID, returnURL, description);

    // Store pending transaction info
    // (In production, use a separate Transaction model)
    res.json({
      message: 'Invoice created successfully',
      invoice: {
        id: invoice.id,
        paymentLink: invoice.paymentLink || invoice.uri,
        orderID,
        amount,
        plan: plan.planName,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.confirmDeposit = async (req, res) => {
  try {
    const { orderID, amount } = req.body;
    const userID = req.userID;

    // Get user
    const user = await User.findById(userID);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Validate plan
    const plan = getPlanByAmount(amount);
    if (!plan) {
      return res.status(400).json({ error: 'Invalid deposit amount' });
    }

    // Calculate values
    const miningPower = calculateMiningPower(amount);
    const dailyEarnings = calculateDailyEarnings(amount, plan.dailyROI);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.miningEffectiveDays);

    // Update user
    user.mainBalance += amount;
    user.totalDeposited += amount;
    user.activePlan = {
      planName: plan.planName,
      amount,
      miningPower,
      dailyROI: plan.dailyROI,
      startDate: new Date(),
      endDate,
      claimedToday: false,
      lastClaimDate: null,
    };

    await user.save();

    // Handle referral commission
    if (user.referrerID) {
      const referrer = await User.findById(user.referrerID);
      if (referrer) {
        const commission = (amount * 10) / 100; // 10% commission
        referrer.referralCommission += commission;
        await referrer.save();

        // Log referral
        const referral = new Referral({
          referrerID: user.referrerID,
          referredID: userID,
          depositAmount: amount,
          commissionEarned: commission,
        });
        await referral.save();
      }
    }

    res.json({
      message: 'Deposit confirmed successfully',
      user: {
        mainBalance: user.mainBalance,
        activePlan: user.activePlan,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createWithdrawal = async (req, res) => {
  try {
    const { amount, walletAddress } = req.body;
    const userID = req.userID;

    // Validate amount
    if (amount < 1) {
      return res.status(400).json({ error: 'Minimum withdrawal is $1' });
    }

    // Get user
    const user = await User.findById(userID);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check balance
    const totalBalance = user.mainBalance + user.referralCommission;
    if (amount > totalBalance) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Check 24h withdrawal limit
    if (user.lastWithdrawalDate) {
      const lastWithdrawal = new Date(user.lastWithdrawalDate);
      const now = new Date();
      const hoursDiff = (now - lastWithdrawal) / (1000 * 60 * 60);
      if (hoursDiff < 24) {
        return res.status(400).json({
          error: `You can withdraw again in ${(24 - hoursDiff).toFixed(1)} hours`,
        });
      }
    }

    // Process withdrawal (in production, integrate with payment gateway)
    user.mainBalance = Math.max(0, user.mainBalance - amount);
    if (user.mainBalance === 0) {
      const remaining = amount - (user.mainBalance + amount);
      user.referralCommission = Math.max(0, user.referralCommission - remaining);
    }

    user.totalWithdrawn += amount;
    user.lastWithdrawalDate = new Date();
    await user.save();

    res.json({
      message: 'Withdrawal request submitted successfully',
      withdrawalID: `WD-${userID}-${Date.now()}`,
      amount,
      walletAddress,
      status: 'Processing',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};