const express = require('express');
const router  = express.Router();
const pool    = require('../config/db');

// GET /api/items
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT i.id, i.name, i.price, i.quantity, i.image_url, i.category_id,
                    COALESCE(c.name, '') AS category
             FROM items i
             LEFT JOIN categories c ON i.category_id = c.id
             ORDER BY i.id DESC`
        );
        res.json(result.rows.map(i => ({
            id: i.id, _id: i.id,
            name: i.name, price: parseFloat(i.price),
            quantity: parseInt(i.quantity),
            image_url: i.image_url || null,
            imageUrl:  i.image_url || null,
            category:  i.category,
            category_id: i.category_id
        })));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/items/add
router.post('/add', async (req, res) => {
    const { name, category_id, price, quantity, image_url } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO items (name, category_id, price, quantity, image_url) VALUES ($1,$2,$3,$4,$5) RETURNING *',
            [name, category_id, price, quantity, image_url || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/items/:id
router.put('/:id', async (req, res) => {
    const { name, category_id, price, quantity, image_url } = req.body;
    try {
        const result = await pool.query(
            'UPDATE items SET name=$1, category_id=$2, price=$3, quantity=$4, image_url=$5 WHERE id=$6 RETURNING *',
            [name, category_id, price, quantity, image_url || null, req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Item not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/items/:id
router.delete('/:id', async (req, res) => {
    try {
        const result = await pool.query('DELETE FROM items WHERE id=$1 RETURNING id', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Item not found' });
        res.json({ message: 'Item deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
