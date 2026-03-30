const pool = require('../config/db');

const getCategories = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM categories ORDER BY name');
        res.json(result.rows.map(c => ({ _id: c.id, name: c.name, description: c.description, createdAt: c.created_at })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createCategory = async (req, res) => {
    const { name, description } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO categories (name, description) VALUES ($1,$2) RETURNING *',
            [name, description]
        );
        const c = result.rows[0];
        res.status(201).json({ _id: c.id, name: c.name, description: c.description, createdAt: c.created_at });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updateCategory = async (req, res) => {
    const { name, description } = req.body;
    try {
        const result = await pool.query(
            'UPDATE categories SET name=$1, description=$2, updated_at=NOW() WHERE id=$3 RETURNING *',
            [name, description, req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Category not found' });
        const c = result.rows[0];
        res.json({ _id: c.id, name: c.name, description: c.description, createdAt: c.created_at });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const result = await pool.query('DELETE FROM categories WHERE id=$1 RETURNING id', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Category not found' });
        res.json({ message: 'Category removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
