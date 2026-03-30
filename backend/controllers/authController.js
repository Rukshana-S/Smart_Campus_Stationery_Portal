const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
    const { name, email, password, department } = req.body;
    try {
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email and password are required' });
        }

        const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const result = await pool.query(
            'INSERT INTO users (name, email, password, role, department) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role',
            [name, email, hashedPassword, 'student', department || null]
        );
        const user = result.rows[0];

        const token = generateToken(user.id);
        const userData = {
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            balance: 0,
            department: department || null,
            token
        };

        res.status(201).json(userData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check if password is bcrypt hashed (starts with $2a$ or $2b$)
        // Admin users inserted directly into DB may have plain text passwords
        let isMatch = false;
        const isHashed = user.password.startsWith('$2a$') || user.password.startsWith('$2b$');

        if (isHashed) {
            isMatch = await bcrypt.compare(password, user.password);
        } else {
            // Plain text comparison for manually inserted admin accounts
            isMatch = (password === user.password);
        }

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Normalize role to camelCase to match frontend expectations
        const roleMap = {
            'stationery_admin': 'stationeryAdmin',
            'amenity_admin': 'amenityAdmin',
            'student': 'student',
            'stationeryAdmin': 'stationeryAdmin',
            'amenityAdmin': 'amenityAdmin'
        };
        const normalizedRole = roleMap[user.role] || user.role;

        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: normalizedRole,
            balance: user.balance,
            department: user.department,
            token: generateToken(user.id)
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { registerUser, loginUser };
