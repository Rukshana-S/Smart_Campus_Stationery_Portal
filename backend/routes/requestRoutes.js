const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// IMPORTANT: specific routes BEFORE dynamic /:id routes

// GET /api/requests/my?studentId=1
router.get('/my', async (req, res) => {
    const { studentId } = req.query;
    if (!studentId) return res.status(400).json({ message: 'studentId required' });
    try {
        const result = await pool.query(
            `SELECT r.id, r.quantity, r.status, r.created_at,
                    i.name AS item_name, i.price AS price
             FROM requests r
             JOIN items i ON r.item_id = i.id
             WHERE r.user_id = $1
             ORDER BY r.created_at DESC`,
            [studentId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/requests/failed-attempts
router.get('/failed-attempts', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT f.id, f.quantity, f.required_amount, f.student_balance, f.shortage, f.attempted_at,
                    u.name AS student_name, u.email AS student_email,
                    i.name AS item_name
             FROM failed_purchases f
             LEFT JOIN users u ON f.student_id = u.id
             LEFT JOIN items i ON f.product_id = i.id
             ORDER BY f.attempted_at DESC LIMIT 50`
        );
        res.json(result.rows.map(r => ({
            _id: r.id,
            studentId: { name: r.student_name, email: r.student_email },
            productId: { name: r.item_name },
            quantity: r.quantity,
            requiredAmount: r.required_amount,
            studentBalance: r.student_balance,
            shortage: r.shortage,
            attemptedAt: r.attempted_at
        })));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/requests — all requests (Admin)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT r.id, r.quantity, r.status, r.created_at,
                    u.id AS user_id, u.name AS student_name, u.email AS student_email,
                    i.id AS item_id, i.name AS item_name, i.price AS price
             FROM requests r
             JOIN users u ON r.user_id = u.id
             JOIN items i ON r.item_id = i.id
             ORDER BY r.created_at DESC`
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/requests — create request
router.post('/', async (req, res) => {
    const user_id  = req.body.user_id  || req.body.studentId;
    const item_id  = req.body.item_id  || req.body.productId;
    const quantity = parseInt(req.body.quantity) || 0;

    if (!user_id || !item_id || quantity < 1) {
        return res.status(400).json({ message: 'user_id, item_id and quantity are required' });
    }

    try {
        const itemRes = await pool.query('SELECT * FROM items WHERE id = $1', [item_id]);
        if (itemRes.rows.length === 0) return res.status(404).json({ message: 'Item not found' });
        const item = itemRes.rows[0];

        if (item.quantity < quantity) return res.status(400).json({ message: 'Not enough stock available' });

        const studentRes = await pool.query('SELECT * FROM users WHERE id = $1', [user_id]);
        if (studentRes.rows.length === 0) return res.status(404).json({ message: 'Student not found' });
        const student = studentRes.rows[0];

        const totalAmount = parseFloat(item.price) * quantity;
        if (student.balance < totalAmount) {
            try {
                await pool.query(
                    'INSERT INTO failed_purchases (student_id, product_id, quantity, required_amount, student_balance, shortage) VALUES ($1,$2,$3,$4,$5,$6)',
                    [student.id, item.id, quantity, totalAmount, student.balance, totalAmount - student.balance]
                );
            } catch (_) { /* ignore FK issues */ }
            return res.status(400).json({ message: 'Insufficient balance', balance: student.balance, required: totalAmount });
        }

        const result = await pool.query(
            "INSERT INTO requests (user_id, item_id, quantity, status) VALUES ($1,$2,$3,'pending') RETURNING *",
            [user_id, item_id, quantity]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/requests/:id/approve
router.put('/:id/approve', async (req, res) => {
    try {
        const result = await pool.query(
            "UPDATE requests SET status='approved' WHERE id=$1 RETURNING *",
            [req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Request not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/requests/:id/status
router.put('/:id/status', async (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'status is required' });
    try {
        const result = await pool.query(
            'UPDATE requests SET status=$1 WHERE id=$2 RETURNING *',
            [status, req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Request not found' });
        res.json({ message: 'Status updated successfully', request: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/requests/:id/issue
router.put('/:id/issue', async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const reqRes = await client.query('SELECT * FROM requests WHERE id=$1', [req.params.id]);
        if (reqRes.rows.length === 0) { await client.query('ROLLBACK'); return res.status(404).json({ message: 'Request not found' }); }
        const request = reqRes.rows[0];

        // Accept both 'approved' and 'Approved'
        if (request.status.toLowerCase() !== 'approved') {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: `Request status is '${request.status}', must be approved first` });
        }

        const itemRes = await client.query('SELECT * FROM items WHERE id=$1', [request.item_id]);
        if (!itemRes.rows[0]) { await client.query('ROLLBACK'); return res.status(404).json({ message: 'Item not found' }); }
        const item = itemRes.rows[0];

        const studentRes = await client.query('SELECT * FROM users WHERE id=$1', [request.user_id]);
        if (!studentRes.rows[0]) { await client.query('ROLLBACK'); return res.status(404).json({ message: 'Student not found' }); }
        const student = studentRes.rows[0];

        const totalAmount    = parseFloat(item.price) * parseInt(request.quantity);
        const studentBalance = parseFloat(student.balance);

        if (studentBalance < totalAmount) {
            await client.query("UPDATE requests SET status='rejected' WHERE id=$1", [request.id]);
            await client.query('COMMIT');
            return res.status(400).json({ message: 'Insufficient student balance', balance: studentBalance, required: totalAmount });
        }
        if (parseInt(item.quantity) < parseInt(request.quantity)) {
            await client.query('ROLLBACK');
            return res.status(400).json({ message: 'Stock unavailable' });
        }

        // Find any admin user as fallback for issued_by_admin
        const adminRes = await client.query("SELECT id FROM users WHERE role IN ('stationeryAdmin','amenityAdmin','admin') LIMIT 1");
        const adminId = adminRes.rows[0]?.id || 2;

        await client.query('UPDATE users SET balance = balance - $1 WHERE id=$2', [totalAmount, student.id]);
        await client.query('UPDATE items SET quantity = quantity - $1 WHERE id=$2', [request.quantity, item.id]);
        await client.query("UPDATE requests SET status='issued' WHERE id=$1", [request.id]);
        await client.query(
            'INSERT INTO transactions (student_id, product_id, quantity, amount, balance_before, balance_after, issued_by_admin) VALUES ($1,$2,$3,$4,$5,$6,$7)',
            [student.id, item.id, request.quantity, totalAmount, studentBalance, studentBalance - totalAmount, adminId]
        );

        await client.query('COMMIT');
        res.json({ message: 'Item issued successfully', balanceDeducted: totalAmount });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('issueItem error:', err.message);
        res.status(500).json({ message: err.message });
    } finally {
        client.release();
    }
});

module.exports = router;
