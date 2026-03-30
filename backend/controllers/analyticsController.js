const pool = require('../config/db');

const getLowStockProducts = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT i.id, i.name, i.quantity, i.price, COALESCE(c.name,'') AS category
             FROM items i
             LEFT JOIN categories c ON i.category_id = c.id
             WHERE i.quantity <= 10
             ORDER BY i.quantity ASC`
        );
        res.json(result.rows.map(p => ({
            id: p.id, _id: p.id, name: p.name,
            category: p.category, quantity: p.quantity, price: p.price
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getTopSellingProducts = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT i.id, i.name, COALESCE(c.name,'') AS category,
                    COALESCE(SUM(t.quantity), 0) AS total_sold
             FROM items i
             LEFT JOIN categories c ON i.category_id = c.id
             LEFT JOIN transactions t ON t.product_id = i.id
             GROUP BY i.id, i.name, c.name
             ORDER BY total_sold DESC
             LIMIT 5`
        );
        res.json(result.rows.map(p => ({
            id: p.id, _id: p.id, name: p.name,
            category: p.category, totalSold: parseInt(p.total_sold)
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getTransactions = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT t.id, t.quantity, t.amount, t.balance_before, t.balance_after, t.issued_at,
                    u.name AS student_name, u.email AS student_email,
                    i.name AS product_name, i.price AS product_price,
                    a.name AS admin_name
             FROM transactions t
             JOIN users u ON t.student_id = u.id
             JOIN items i ON t.product_id = i.id
             JOIN users a ON t.issued_by_admin = a.id
             ORDER BY t.issued_at DESC`
        );
        res.json(result.rows.map(r => ({
            id: r.id, _id: r.id,
            student_name: r.student_name,
            studentId: { name: r.student_name, email: r.student_email },
            product_name: r.product_name,
            productId: { name: r.product_name, price: r.product_price },
            quantity: r.quantity,
            amount: r.amount,
            issued_at: r.issued_at,
            issuedAt: r.issued_at
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getLowStockProducts, getTopSellingProducts, getTransactions };
