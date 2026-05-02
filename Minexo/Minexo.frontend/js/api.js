const API_BASE_URL = 'http://localhost:5000/api';
let token = localStorage.getItem('authToken');

const api = {
  async request(endpoint, method = 'GET', body = null) {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const config = {
      method,
      headers,
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'API Error');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  auth: {
    signup(email, password, referralCode = '') {
      return api.request('/auth/signup', 'POST', {
        email,
        password,
        referralCode,
      });
    },

    login(email, password) {
      return api.request('/auth/login', 'POST', { email, password });
    },

    getProfile() {
      return api.request('/auth/profile');
    },
  },

  payment: {
    createDeposit(amount) {
      return api.request('/payment/deposit', 'POST', { amount });
    },

    confirmDeposit(orderID, amount) {
      return api.request('/payment/deposit-confirm', 'POST', { orderID, amount });
    },

    createWithdrawal(amount, walletAddress) {
      return api.request('/payment/withdraw', 'POST', {
        amount,
        walletAddress,
      });
    },
  },

  mining: {
    claimROI() {
      return api.request('/mining/claim-roi', 'POST');
    },

    getMiningStats() {
      return api.request('/mining/stats');
    },

    transferMinedToMain() {
      return api.request('/mining/transfer-to-main', 'POST');
    },
  },
};