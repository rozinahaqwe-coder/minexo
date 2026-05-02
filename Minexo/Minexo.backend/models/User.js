const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  referralCode: {
    type: String,
    unique: true,
    required: true,
  },
  referralLink: {
    type: String,
    required: true,
  },
  referrerID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  mainBalance: {
    type: Number,
    default: 0,
  },
  referralCommission: {
    type: Number,
    default: 0,
  },
  minedBalance: {
    type: Number,
    default: 0,
  },
  totalDeposited: {
    type: Number,
    default: 0,
  },
  totalWithdrawn: {
    type: Number,
    default: 0,
  },
  activePlan: {
    planName: String,
    amount: Number,
    miningPower: Number, // in GH/s
    dailyROI: Number,
    startDate: Date,
    endDate: Date,
    claimedToday: Boolean,
    lastClaimDate: Date,
  },
  lastWithdrawalDate: {
    type: Date,
    default: null,
  },
  miningLogs: [
    {
      date: Date,
      earned: Number,
      claimed: Boolean,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', UserSchema);