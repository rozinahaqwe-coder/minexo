const mongoose = require('mongoose');

const ReferralSchema = new mongoose.Schema({
  referrerID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  referredID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  depositAmount: Number,
  commissionEarned: Number, // 10% of depositAmount
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Referral', ReferralSchema);