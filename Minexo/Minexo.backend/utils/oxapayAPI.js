const axios = require('axios');
require('dotenv').config();

const OXAPAY_BASE_URL = 'https://api.oxapay.com/v1';
const MERCHANT_API_KEY = process.env.OXAPAY_API_KEY;

const createInvoice = async (amount, orderID, returnURL, description) => {
  try {
    const response = await axios.post(
      `${OXAPAY_BASE_URL}/payment/invoice`,
      {
        amount: amount,
        currency: 'USD',
        lifetime: 30,
        fee_paid_by_payer: 1,
        under_paid_coverage: 2.5,
        to_currency: 'USDT',
        auto_withdrawal: false,
        mixed_payment: true,
        return_url: returnURL,
        order_id: orderID,
        thanks_message: `Thank you for depositing $${amount} to Minexo! Start mining now!`,
        description: description,
        sandbox: false,
      },
      {
        headers: {
          merchant_api_key: MERCHANT_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Oxapay API Error:', error.response?.data || error.message);
    throw error;
  }
};

module.exports = { createInvoice };