const mongoose = require('mongoose');

const MiningLogSchema = new mongoose.Schema({
  userID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  planName: String,
  miningPower: Number, // GH/s
  dailyEarnings: Number,
  date: {
    type: Date,
    default: Date.now,
  },
  claimed: {
    type: Boolean,
    default: false,
  },
  claimedAt: Date,
});

module.exports = mongoose.model('MiningLog', MiningLogSchema);