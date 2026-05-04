const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserBalance, getUsers, getDashboardStats, updateProfile, changePassword, forgotPassword, resetPassword } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.route('/profile').get(getUserProfile).put(protect, updateProfile);
router.route('/balance').put(updateUserBalance);
router.route('/stats').get(getDashboardStats);
router.route('/change-password').put(protect, changePassword);
router.route('/forgot-password').post(forgotPassword);
router.route('/reset-password').post(resetPassword);
router.route('/').get(getUsers);

module.exports = router;
