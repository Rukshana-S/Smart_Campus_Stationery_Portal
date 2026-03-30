const pool = require('../config/db');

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

module.exports = { getUserProfile, updateUserBalance, getUsers, getDashboardStats };
