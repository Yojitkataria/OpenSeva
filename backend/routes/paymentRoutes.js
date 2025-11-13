const express = require("express");
const router = express.Router();

// TEMP: mock order creation until Razorpay is added
router.post("/create-order", (req, res) => {
  const { amount } = req.body;

  if (!amount) {
    return res.status(400).json({ error: "Amount is required" });
  }

  return res.json({
    success: true,
    orderId: "mock_order_" + Date.now(),
    amount,
  });
});

module.exports = router;
