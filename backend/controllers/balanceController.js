const pool = require('../config/db');

const addBalance = async (req, res) => {
    const { studentId, amount, adminId } = req.body;
    try {
        if (!studentId) return res.status(400).json({ message: 'Student ID is required' });
        if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return res.status(400).json({ message: 'Amount must be a positive number' });

        const studentRes = await pool.query('SELECT * FROM users WHERE id = $1', [studentId]);
        if (studentRes.rows.length === 0) return res.status(404).json({ message: 'Student not found' });

        const result = await pool.query(
            'UPDATE users SET balance = balance + $1 WHERE id = $2 RETURNING id, name, balance',
            [Number(amount), studentId]
        );

        await pool.query(
            'INSERT INTO balance_logs (student_id, amount_added, updated_by_admin, action) VALUES ($1,$2,$3,$4)',
            [studentId, Number(amount), adminId || studentId, 'add']
        );

        const user = result.rows[0];
        res.status(200).json({ _id: user.id, name: user.name, balance: user.balance, message: 'Balance added successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateBalance = async (req, res) => {
    const { studentId, amount, adminId } = req.body;
    try {
        if (!studentId) return res.status(400).json({ message: 'Student ID required' });
        if (amount === undefined || isNaN(Number(amount)) || Number(amount) < 0) return res.status(400).json({ message: 'Amount must be non-negative' });

        const studentRes = await pool.query('SELECT balance FROM users WHERE id = $1', [studentId]);
        if (studentRes.rows.length === 0) return res.status(404).json({ message: 'Student not found' });

        const oldBalance = studentRes.rows[0].balance;
        const result = await pool.query(
            'UPDATE users SET balance = $1 WHERE id = $2 RETURNING id, name, balance',
            [Number(amount), studentId]
        );

        await pool.query(
            'INSERT INTO balance_logs (student_id, amount_added, updated_by_admin, action) VALUES ($1,$2,$3,$4)',
            [studentId, Number(amount) - oldBalance, adminId || studentId, 'update']
        );

        const user = result.rows[0];
        res.json({ _id: user.id, name: user.name, balance: user.balance, message: 'Balance updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getBalanceLogs = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT bl.*, u.name AS student_name, u.email AS student_email, a.name AS admin_name
             FROM balance_logs bl
             LEFT JOIN users u ON bl.student_id = u.id
             LEFT JOIN users a ON bl.updated_by_admin = a.id
             ORDER BY bl.updated_at DESC`
        );
        res.json(result.rows.map(r => ({
            _id: r.id,
            studentId: { name: r.student_name, email: r.student_email },
            updatedByAdmin: { name: r.admin_name || 'Admin' },
            amountAdded: r.amount_added,
            action: r.action,
            updatedAt: r.updated_at
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getWalletHistory = async (req, res) => {
    const studentId = req.query.studentId;
    try {
        if (!studentId) return res.status(400).json({ message: 'studentId query param required' });

        const rechargesRes = await pool.query(
            `SELECT bl.*, a.name AS admin_name FROM balance_logs bl
             LEFT JOIN users a ON bl.updated_by_admin = a.id
             WHERE bl.student_id = $1 ORDER BY bl.updated_at DESC`,
            [studentId]
        );

        const purchasesRes = await pool.query(
            `SELECT t.*, i.name AS product_name FROM transactions t
             LEFT JOIN items i ON t.product_id = i.id
             WHERE t.student_id = $1 ORDER BY t.issued_at DESC`,
            [studentId]
        );

        const studentRes = await pool.query('SELECT balance FROM users WHERE id = $1', [studentId]);

        res.json({
            currentBalance: parseFloat(studentRes.rows[0]?.balance || 0),
            recharges: rechargesRes.rows.map(r => ({
                _id: r.id, amountAdded: r.amount_added, action: r.action,
                updatedAt: r.updated_at, updatedByAdmin: { name: r.admin_name || 'Admin' }
            })),
            purchases: purchasesRes.rows.map(r => ({
                _id: r.id, productId: { name: r.product_name || 'N/A' },
                quantity: r.quantity, amount: r.amount,
                balanceAfter: r.balance_after, issuedAt: r.issued_at
            }))
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { addBalance, updateBalance, getBalanceLogs, getWalletHistory };
