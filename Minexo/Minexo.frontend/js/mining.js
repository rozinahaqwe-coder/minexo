async function claimROI() {
  try {
    const response = await api.mining.claimROI();
    alert(`✅ ROI Claimed!\n\nEarnings: $${response.dailyEarnings.toFixed(2)}\nTotal Mined: $${response.minedBalance.toFixed(
      2
    )}`);
    loadDashboard();
    loadMiningStats();
  } catch (error) {
    alert('❌ Error: ' + error.message);
  }
}

async function transferMinedToMain() {
  if (confirm('Transfer all mined balance to main balance?')) {
    try {
      const response = await api.mining.transferMinedToMain();
      alert(`✅ Transferred!\n\nMain Balance: $${response.mainBalance.toFixed(2)}`);
      loadDashboard();
      loadMiningStats();
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  }
}

async function loadMiningStats() {
  try {
    const stats = await api.mining.getMiningStats();

    if (stats.activePlan) {
      const dailyROI = (stats.activePlan.amount * stats.activePlan.dailyROI) / 100;
      document.getElementById('dailyROIAvailable').textContent = `$${dailyROI.toFixed(2)}`;
      document.getElementById('miningPower').textContent = `${(stats.activePlan.miningPower / 1000).toFixed(0)}K GH/s`;
    }

    // Display mining history
    const historyHTML = stats.logs
      .map(
        (log) => `
      <div class="mining-log-item" style="padding: 12px; border-bottom: 1px solid var(--border-color);">
        <p><strong>${log.planName}</strong> - $${log.dailyEarnings.toFixed(2)}</p>
        <p style="color: var(--text-secondary); font-size: 12px;">
          ${new Date(log.date).toLocaleDateString()} ${log.claimed ? '✅ Claimed' : '⏳ Pending'}
        </p>
      </div>
    `
      )
      .join('');

    document.getElementById('miningHistoryContainer').innerHTML =
      historyHTML || '<p style="text-align: center; color: #999;">No mining history yet.</p>';
  } catch (error) {
    console.error('Error loading mining stats:', error);
  }
}

// Load mining stats when viewing mining section
document.addEventListener('DOMContentLoaded', () => {
  // Load initial data
  if (localStorage.getItem('authToken')) {
    loadDashboard();
  }
});