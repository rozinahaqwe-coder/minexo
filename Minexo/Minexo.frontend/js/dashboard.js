const MINING_PLANS = {
  Bronze: { min: 1, max: 10, roi: 5, days: 180 },
  Silver: { min: 10, max: 50, roi: 7, days: 180 },
  Gold: { min: 50, max: 150, roi: 10, days: 180 },
  Platinum: { min: 150, max: 1000, roi: 12, days: 180 },
  Diamond: { min: 1000, max: 10000, roi: 15, days: 180 },
  Pro: { min: 10000, max: 50000, roi: 18, days: 180 },
  Master: { min: 50000, max: 1000000, roi: 20, days: 180 },
};

async function loadDashboard() {
  try {
    const profile = await api.auth.getProfile();

    document.getElementById('userEmail').textContent = profile.user.email;
    document.getElementById('mainBalance').textContent = `$${profile.user.mainBalance.toFixed(2)}`;
    document.getElementById('minedBalance').textContent = `$${profile.user.minedBalance.toFixed(2)}`;
    document.getElementById('referralCommission').textContent = `$${profile.user.referralCommission.toFixed(2)}`;
    document.getElementById('availableBalance').textContent = `$${(
      profile.user.mainBalance + profile.user.referralCommission
    ).toFixed(2)}`;

    // Display Active Plan
    if (profile.user.activePlan) {
      const plan = profile.user.activePlan;
      const endDate = new Date(plan.endDate);
      const now = new Date();
      const daysRemaining = Math.max(0, Math.ceil((endDate - now) / (1000 * 60 * 60 * 24)));

      document.getElementById('activePlanContent').innerHTML = `
        <div style="padding: 20px;">
          <p><strong>Plan:</strong> ${plan.planName}</p>
          <p><strong>Deposit:</strong> $${plan.amount.toFixed(2)}</p>
          <p><strong>Mining Power:</strong> ${(plan.miningPower / 1000).toFixed(0)}K GH/s</p>
          <p><strong>Daily ROI:</strong> ${plan.dailyROI}% ($${(
        (plan.amount * plan.dailyROI) /
        100
      ).toFixed(2)})</p>
          <p><strong>Days Remaining:</strong> ${daysRemaining}</p>
          <div style="margin-top: 15px;">
            <button class="btn-primary" onclick="claimROI()" style="width: 100%;">
              Claim Daily ROI
            </button>
          </div>
        </div>
      `;
    } else {
      document.getElementById('activePlanContent').innerHTML =
        '<p style="text-align: center; color: #999">No active plan. Make a deposit to start.</p>';
    }

    // Display referral link
    document.getElementById('referralLink').value = profile.user.referralLink;

    renderPlans();
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

function renderPlans() {
  const container = document.getElementById('plansContainer');
  container.innerHTML = '';

  for (const [name, config] of Object.entries(MINING_PLANS)) {
    const card = document.createElement('div');
    card.className = 'plan-card';
    card.innerHTML = `
      <h4>${name}</h4>
      <p>$${config.min} - $${config.max}</p>
      <p class="plan-roi">${config.roi}% ROI/24h</p>
      <p>${config.days} days</p>
    `;
    container.appendChild(card);
  }
}

// Deposit Form
document.getElementById('depositForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const amount = parseFloat(document.getElementById('depositAmount').value);

  // Validate amount
  let validPlan = null;
  for (const [name, config] of Object.entries(MINING_PLANS)) {
    if (amount >= config.min && amount <= config.max) {
      validPlan = { name, ...config };
      break;
    }
  }

  if (!validPlan) {
    alert('Amount does not match any mining plan');
    return;
  }

  try {
    const response = await api.payment.createDeposit(amount);

    // Show payment link
    alert(
      `Payment Invoice Created!\n\nPlan: ${response.invoice.plan}\nAmount: $${response.invoice.amount}\n\nClick OK to proceed to payment page.`
    );

    window.open(response.invoice.paymentLink, '_blank');

    // After payment, call confirmDeposit
    setTimeout(async () => {
      try {
        await api.payment.confirmDeposit(response.invoice.orderID, amount);
        alert('Deposit confirmed! Your mining plan is now active.');
        loadDashboard();
        document.getElementById('depositForm').reset();
      } catch (error) {
        console.log('Please confirm deposit manually if payment was successful');
      }
    }, 5000);
  } catch (error) {
    alert('Error creating deposit: ' + error.message);
  }
});

document.getElementById('depositAmount').addEventListener('change', (e) => {
  const amount = parseFloat(e.target.value);

  for (const [name, config] of Object.entries(MINING_PLANS)) {
    if (amount >= config.min && amount <= config.max) {
      const dailyROI = (amount * config.roi) / 100;
      const totalROI = dailyROI * config.days;

      document.getElementById('planInfo').textContent = `Plan: ${name}`;
      document.getElementById('planDetailsDeposit').innerHTML = `
        <p>💰 <strong>Mining Plan:</strong> ${name}</p>
        <p>⛏️ <strong>Mining Power:</strong> ${(amount * 1000) / 1000}K GH/s</p>
        <p>📈 <strong>Daily ROI:</strong> ${config.roi}% ($${dailyROI.toFixed(2)})</p>
        <p>📅 <strong>Duration:</strong> ${config.days} days</p>
        <p>💵 <strong>Total Potential Earnings:</strong> $${totalROI.toFixed(2)}</p>
      `;
      return;
    }
  }

  document.getElementById('planInfo').textContent = 'Invalid amount for any plan';
  document.getElementById('planDetailsDeposit').innerHTML = '';
});

// Withdraw Form
document.getElementById('withdrawForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const amount = parseFloat(document.getElementById('withdrawAmount').value);
  const walletAddress = document.getElementById('walletAddress').value;

  if (!walletAddress.startsWith('0x') || walletAddress.length !== 42) {
    alert('Invalid wallet address');
    return;
  }

  try {
    const response = await api.payment.createWithdrawal(amount, walletAddress);
    alert(`Withdrawal request submitted!\nID: ${response.withdrawalID}\nStatus: ${response.status}`);
    loadDashboard();
    document.getElementById('withdrawForm').reset();
  } catch (error) {
    alert('Error creating withdrawal: ' + error.message);
  }
});

function showSection(e, section) {
  e.preventDefault();

  document.querySelectorAll('.content-section').forEach((el) => {
    el.classList.remove('active');
  });

  document.querySelectorAll('.nav-link').forEach((el) => {
    el.classList.remove('active');
  });

  document.getElementById(section).classList.add('active');
  event.target.classList.add('active');
}

function copyReferralLink() {
  const link = document.getElementById('referralLink').value;
  navigator.clipboard.writeText(link);
  alert('Referral link copied!');
}