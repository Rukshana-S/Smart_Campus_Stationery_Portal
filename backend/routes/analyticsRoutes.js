const express = require('express');
const router = express.Router();
const { getLowStockProducts, getTopSellingProducts, getTransactions } = require('../controllers/analyticsController');

router.get('/low-stock',    getLowStockProducts);
router.get('/top-selling',  getTopSellingProducts);
router.get('/transactions', getTransactions);

module.exports = router;
