const axios = require('axios');

module.exports = async (req, res) => {
    // CORS Headers set karein taaki Blogger se request block na ho
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { order_amount, customer_details } = req.body;
        const order_id = "ORDER_" + Date.now(); // Unique order ID generated on the fly

        // Cashfree Sandbox Order Endpoint
        const url = "https://sandbox.cashfree.com/pg/orders";

        const response = await axios.post(url, {
            order_amount: order_amount,
            order_currency: "INR",
            order_id: order_id,
            customer_details: customer_details
        }, {
            headers: {
                "x-client-id": process.env.CASHFREE_CLIENT_ID || "TEST111306697cd6c275229cf1675ab096603111",
                "x-client-secret": process.env.CASHFREE_SECRET_KEY || "cfsk_ma_test_d0bf68548c18aef2b5d21f39fc976890_b599c8c0",
                "x-api-version": "2023-08-01",
                "Content-Type": "application/json"
            }
        });

        // session_id front-end ko lautayein
        res.status(200).json({ payment_session_id: response.data.payment_session_id });

    } catch (error) {
        console.error("Error creating order:", error.response ? error.response.data : error.message);
        res.status(500).json({ error: error.response ? error.response.data : error.message });
    }
};
