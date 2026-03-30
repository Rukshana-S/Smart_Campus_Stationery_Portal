const pool = require('../config/db');

// GET /api/requests — all requests (Admin)
const getRequests = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT r.id, r.quantity, r.status, r.created_at,
                    u.id AS user_id, u.name AS student_name, u.email AS student_email,
                    i.id AS item_id, i.name AS item_name, i.price AS item_price
             FROM requests r
             JOIN users u ON r.user_id = u.id
             JOIN items i ON r.item_id = i.id
             ORDER BY r.created_at DESC`
        );
        res.json(result.rows.map(mapRequestFull));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/requests/my?studentId=1
const getMyRequests = async (req, res) => {
    const studentId = req.query.studentId;
    try {
        if (!studentId) return res.status(400).json({ message: 'studentId query param required' });
        const result = await pool.query(
            `SELECT r.id, r.quantity, r.status, r.created_at,
                    i.id AS item_id, i.name AS item_name, i.price AS item_price
             FROM requests r
             JOIN items i ON r.item_id = i.id
             WHERE r.user_id = $1
             ORDER BY r.created_at DESC`,
            [studentId]
        );
        res.json(result.rows.map(mapRequestWithProduct));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /api/requests — accepts both { user_id, item_id } and { studentId, productId }
const createRequest = async (req, res) => {
    // Support both field name formats
    const user_id   = req.body.user_id   || req.body.studentId;
    const item_id   = req.body.item_id   || req.body.productId;
    const quantity  = parseInt(req.body.quantity) || 0;

    try {
        if (!user_id)  return res.status(400).json({ message: 'user_id is required' });
        if (!item_id)  return res.status(400).json({ message: 'item_id is required' });
        if (quantity < 1) return res.status(400).json({ message: 'quantity must be at least 1' });

        const itemRes = await pool.query('SELECT * FROM items WHERE id = $1', [item_id]);
        if (itemRes.rows.length === 0) return res.status(404).json({ message: 'Item not found' });
        const item = itemRes.rows[0];

        if (item.quantity < quantity) return res.status(400).json({ message: 'Not enough stock available' });

        const studentRes = await pool.query('SELECT * FROM users WHERE id = $1', [user_id]);
        if (studentRes.rows.length === 0) return res.status(404).json({ message: 'Student not found' });
        const student = studentRes.rows[0];

        const totalAmount = parseFloat(item.price) * quantity;

        if (student.balance < totalAmount) {
            return res.status(400).json({
                message: 'Insufficient balance',
                balance: student.balance,
                required: totalAmount
            });
        }

        const result = await pool.query(
            "INSERT INTO requests (user_id, item_id, quantity, status) VALUES ($1,$2,$3,'pending') RETURNING *",
            [user_id, item_id, quantity]
        );
        res.status(201).json(mapRequest(result.rows[0]));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/requests/failed-attempts
const getFailedAttempts = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT f.*, u.name AS student_name, u.email AS student_email,
                    i.name AS product_name, i.price AS product_price
             FROM failed_purchases f
             LEFT JOIN users u ON f.student_id = u.id
             LEFT JOIN items i ON f.product_id = i.id
             ORDER BY f.attempted_at DESC LIMIT 50`
        );
        res.json(result.rows.map(r => ({
            _id: r.id,
            studentId: { name: r.student_name, email: r.student_email },
            productId: { name: r.product_name, price: r.product_price },
            quantity: r.quantity, requiredAmount: r.required_amount,
            studentBalance: r.student_balance, shortage: r.shortage, attemptedAt: r.attempted_at
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/requests/:id/approve
const approveRequest = async (req, res) => {
    try {
        const result = await pool.query(
            'UPDATE requests SET status=$1 WHERE id=$2 RETURNING *',
            ['approved', req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Request not found' });
        res.json(mapRequest(result.rows[0]));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/requests/:id/status
const updateRequestStatus = async (req, res) => {
    const { status } = req.body;
    try {
        const result = await pool.query(
            'UPDATE requests SET status=$1 WHERE id=$2 RETURNING *',
            [status, req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Request not found' });
        res.json(mapRequest(result.rows[0]));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/requests/:id/issue
const issueItem = async (req, res) => {
    const adminId = req.body.adminId || 1;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const reqRes = await client.query('SELECT * FROM requests WHERE id = $1', [req.params.id]);
        if (reqRes.rows.length === 0) { await client.query('ROLLBACK'); return res.status(404).json({ message: 'Request not found' }); }
        const request = reqRes.rows[0];

        if (request.status !== 'approved') { await client.query('ROLLBACK'); return res.status(400).json({ message: 'Request must be approved before issuing' }); }

        const itemRes = await client.query('SELECT * FROM items WHERE id = $1', [request.item_id]);
        if (!itemRes.rows[0]) { await client.query('ROLLBACK'); return res.status(404).json({ message: 'Item not found' }); }
        const item = itemRes.rows[0];

        const studentRes = await client.query('SELECT * FROM users WHERE id = $1', [request.user_id]);
        const student = studentRes.rows[0];
        const totalAmount = parseFloat(item.price) * request.quantity;

        if (student.balance < totalAmount) {
            await client.query('UPDATE requests SET status=$1 WHERE id=$2', ['rejected', request.id]);
            await client.query('COMMIT');
            return res.status(400).json({ message: 'Insufficient student balance' });
        }
        if (item.quantity < request.quantity) { await client.query('ROLLBACK'); return res.status(400).json({ message: 'Stock unavailable' }); }

        await client.query('UPDATE users SET balance = balance - $1 WHERE id = $2', [totalAmount, student.id]);
        await client.query('UPDATE items SET quantity = quantity - $1 WHERE id = $2', [request.quantity, item.id]);
        await client.query('UPDATE requests SET status=$1 WHERE id=$2', ['issued', request.id]);

        await client.query('COMMIT');
        res.json({ request: mapRequest(request), message: 'Item issued successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        res.status(500).json({ message: error.message });
    } finally {
        client.release();
    }
};

// Mappers
const mapRequest = (r) => ({
    _id: r.id, id: r.id,
    studentId: r.user_id, user_id: r.user_id,
    productId: r.item_id, item_id: r.item_id,
    quantity: r.quantity, status: r.status, created_at: r.created_at, createdAt: r.created_at
});

const mapRequestWithProduct = (r) => ({
    _id: r.id, id: r.id,
    productId: { _id: r.item_id, name: r.item_name, price: r.item_price },
    item_name: r.item_name, product_price: r.item_price,
    quantity: r.quantity, status: r.status, created_at: r.created_at
});

const mapRequestFull = (r) => ({
    _id: r.id, id: r.id,
    studentId: { _id: r.user_id, name: r.student_name, email: r.student_email },
    productId: { _id: r.item_id, name: r.item_name, price: r.item_price },
    student_name: r.student_name, user_id: r.user_id,
    item_name: r.item_name, product_price: r.item_price,
    quantity: r.quantity, status: r.status, created_at: r.created_at
});

module.exports = { createRequest, getMyRequests, getRequests, getFailedAttempts, approveRequest, updateRequestStatus, issueItem };
