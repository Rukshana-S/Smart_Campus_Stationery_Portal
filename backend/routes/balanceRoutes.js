const express = require('express');
const router = express.Router();
const { addBalance, updateBalance, getBalanceLogs, getWalletHistory } = require('../controllers/balanceController');

router.route('/add').post(addBalance);
router.route('/update').put(updateBalance);
router.route('/logs').get(getBalanceLogs);
router.route('/wallet-history').get(getWalletHistory);

module.exports = router;
