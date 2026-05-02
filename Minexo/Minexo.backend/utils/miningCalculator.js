// Mining Plans Configuration
const MINING_PLANS = {
  Bronze: {
    minAmount: 1,
    maxAmount: 10,
    dailyROI: 5, // 5%
    miningEffectiveDays: 180,
    powerPerDollar: 1000, // 1000 GH/s per $1
  },
  Silver: {
    minAmount: 10,
    maxAmount: 50,
    dailyROI: 7, // 7%
    miningEffectiveDays: 180,
    powerPerDollar: 1000,
  },
  Gold: {
    minAmount: 50,
    maxAmount: 150,
    dailyROI: 10, // 10%
    miningEffectiveDays: 180,
    powerPerDollar: 1000,
  },
  Platinum: {
    minAmount: 150,
    maxAmount: 1000,
    dailyROI: 12, // 12%
    miningEffectiveDays: 180,
    powerPerDollar: 1000,
  },
  Diamond: {
    minAmount: 1000,
    maxAmount: 10000,
    dailyROI: 15, // 15%
    miningEffectiveDays: 180,
    powerPerDollar: 1000,
  },
  Pro: {
    minAmount: 10000,
    maxAmount: 50000,
    dailyROI: 18, // 18%
    miningEffectiveDays: 180,
    powerPerDollar: 1000,
  },
  Master: {
    minAmount: 50000,
    maxAmount: 1000000,
    dailyROI: 20, // 20%
    miningEffectiveDays: 180,
    powerPerDollar: 1000,
  },
};

const getPlanByAmount = (amount) => {
  for (const [planName, config] of Object.entries(MINING_PLANS)) {
    if (amount >= config.minAmount && amount <= config.maxAmount) {
      return { planName, ...config };
    }
  }
  return null;
};

const calculateDailyEarnings = (amount, dailyROI) => {
  return (amount * dailyROI) / 100;
};

const calculateMiningPower = (amount) => {
  return amount * 1000; // 1000 GH/s per $1
};

const calculateTotalPotentialEarnings = (amount, dailyROI, days) => {
  return calculateDailyEarnings(amount, dailyROI) * days;
};

module.exports = {
  MINING_PLANS,
  getPlanByAmount,
  calculateDailyEarnings,
  calculateMiningPower,
  calculateTotalPotentialEarnings,
};