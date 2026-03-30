const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserBalance, getUsers, getDashboardStats } = require('../controllers/userController');

router.route('/profile').get(getUserProfile);
router.route('/balance').put(updateUserBalance);
router.route('/stats').get(getDashboardStats);
router.route('/').get(getUsers);

module.exports = router;
