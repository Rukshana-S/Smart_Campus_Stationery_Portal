const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const getUserProfile = async (req, res) => {
    const userId = req.query.userId;
    try {
        if (!userId) return res.status(400).json({ message: 'userId query param required' });
        const result = await pool.query(
            'SELECT id, name, email, role, department, balance FROM users WHERE id = $1', [userId]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
        const u = result.rows[0];
        res.json({ _id: u.id, name: u.name, email: u.email, role: u.role, department: u.department, balance: u.balance });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateUserBalance = async (req, res) => {
    const { userId, amount } = req.body;
    try {
        if (!userId || amount === undefined) return res.status(400).json({ message: 'userId and amount required' });
        const result = await pool.query(
            'UPDATE users SET balance = balance + $1 WHERE id = $2 RETURNING id, name, balance',
            [Number(amount), userId]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
        const u = result.rows[0];
        res.json({ _id: u.id, name: u.name, balance: u.balance });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getUsers = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name, email, role, department, balance FROM users ORDER BY name'
        );
        res.json(result.rows.map(u => ({
            _id: u.id, name: u.name, email: u.email,
            role: u.role, department: u.department, idCardBalance: u.balance
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        const [usersRes, productsRes, requestsRes, salesRes] = await Promise.all([
            pool.query("SELECT COUNT(*) FROM users WHERE role = 'student'"),
            pool.query('SELECT COUNT(*) FROM items'),
            pool.query('SELECT COUNT(*) FROM requests'),
            pool.query('SELECT COALESCE(SUM(amount), 0) AS total FROM transactions')
        ]);
        res.json({
            totalUsers:    parseInt(usersRes.rows[0].count),
            totalProducts: parseInt(productsRes.rows[0].count),
            totalOrders:   parseInt(requestsRes.rows[0].count),
            totalSales:    parseFloat(salesRes.rows[0].total)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateProfile = async (req, res) => {
    const userId = req.user._id;
    const { name, email } = req.body;
    try {
        if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });
        const existing = await pool.query('SELECT id FROM users WHERE email = $1 AND id != $2', [email, userId]);
        if (existing.rows.length > 0) return res.status(400).json({ message: 'Email already in use' });
        const result = await pool.query(
            'UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING id, name, email, role, department, balance',
            [name, email, userId]
        );
        const u = result.rows[0];
        res.json({ _id: u.id, name: u.name, email: u.email, role: u.role, department: u.department, balance: u.balance });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const changePassword = async (req, res) => {
    const userId = req.user._id;
    const { oldPassword, newPassword } = req.body;
    try {
        if (!oldPassword || !newPassword) return res.status(400).json({ message: 'Both passwords are required' });
        if (newPassword.length < 6) return res.status(400).json({ message: 'New password must be at least 6 characters' });
        const result = await pool.query('SELECT password FROM users WHERE id = $1', [userId]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
        const stored = result.rows[0].password;
        const isHashed = stored.startsWith('$2a$') || stored.startsWith('$2b$');
        const isMatch = isHashed ? await bcrypt.compare(oldPassword, stored) : (oldPassword === stored);
        if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });
        const hashed = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, userId]);
        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        if (!email) return res.status(400).json({ message: 'Email is required' });
        const result = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'No account found with that email' });
        const token = crypto.randomBytes(32).toString('hex');
        const expiry = new Date(Date.now() + 15 * 60 * 1000);
        await pool.query('UPDATE users SET reset_token = $1, reset_token_expiry = $2 WHERE email = $3', [token, expiry, email]);
        res.json({ message: 'Reset token generated', token });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const resetPassword = async (req, res) => {
    const { token, newPassword } = req.body;
    try {
        if (!token || !newPassword) return res.status(400).json({ message: 'Token and new password are required' });
        if (newPassword.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

        // Check if columns exist first
        const colCheck = await pool.query(`
            SELECT column_name FROM information_schema.columns
            WHERE table_name = 'users' AND column_name = 'reset_token'
        `);
        if (colCheck.rows.length === 0) {
            return res.status(500).json({ message: 'Reset token feature not set up. Please restart the server.' });
        }

        const result = await pool.query(
            'SELECT id FROM users WHERE reset_token = $1 AND reset_token_expiry > NOW()',
            [token.trim()]
        );
        if (result.rows.length === 0) {
            // Check if token exists but expired
            const expiredCheck = await pool.query(
                'SELECT id, reset_token_expiry FROM users WHERE reset_token = $1', [token.trim()]
            );
            if (expiredCheck.rows.length > 0) {
                return res.status(400).json({ message: 'Reset token has expired. Please request a new one.' });
            }
            return res.status(400).json({ message: 'Invalid reset token. Please copy it exactly from the Forgot Password page.' });
        }
        const hashed = await bcrypt.hash(newPassword, 10);
        await pool.query(
            'UPDATE users SET password = $1, reset_token = NULL, reset_token_expiry = NULL WHERE id = $2',
            [hashed, result.rows[0].id]
        );
        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getUserProfile, updateUserBalance, getUsers, getDashboardStats, updateProfile, changePassword, forgotPassword, resetPassword };
