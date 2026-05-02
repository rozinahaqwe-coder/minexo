const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const generateToken = (userID) => {
  return jwt.sign({ userID }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const generateReferralCode = () => {
  return uuidv4().substring(0, 8).toUpperCase();
};

exports.signup = async (req, res) => {
  try {
    const { email, password, referralCode } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Generate unique referral code
    const newReferralCode = generateReferralCode();
    const referralLink = `https://${process.env.DOMAIN}/?ref=${newReferralCode}`;

    // Check if referred by someone
    let referrerID = null;
    if (referralCode) {
      const referrer = await User.findOne({ referralCode });
      if (referrer) {
        referrerID = referrer._id;
      }
    }

    // Create new user
    user = new User({
      email,
      password,
      referralCode: newReferralCode,
      referralLink,
      referrerID,
    });

    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        referralLink: user.referralLink,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        referralLink: user.referralLink,
        mainBalance: user.mainBalance,
        referralCommission: user.referralCommission,
        minedBalance: user.minedBalance,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userID);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user._id,
        email: user.email,
        referralLink: user.referralLink,
        referralCode: user.referralCode,
        mainBalance: user.mainBalance,
        referralCommission: user.referralCommission,
        minedBalance: user.minedBalance,
        totalDeposited: user.totalDeposited,
        totalWithdrawn: user.totalWithdrawn,
        activePlan: user.activePlan,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};