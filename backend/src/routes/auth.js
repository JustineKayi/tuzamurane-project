const express = require('express');
const router = express.Router();

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Register a new user
router.post('/register', async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  // Validate role
  const allowedRoles = ['admin', 'manager', 'cashier'];
  const userRole = role && allowedRoles.includes(role.toLowerCase()) ? role.toLowerCase() : 'cashier';

  try {
    // Check if user already exists
    const [existingUsers] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Username is already taken' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await pool.query(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hashedPassword, userRole]
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: { id: result.insertId, username, role: userRole }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during registration', error: err.message });
  }
});

// User Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  try {
    // Fetch user from DB
    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const user = users[0];

    
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }


    // Generate JWT token
    const tokenPayload = { id: user.id, username: user.username, role: user.role };
    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET || 'tuzamurane_jwt_secret_key_2026',
      { expiresIn: '24h' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, role: user.role }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get user profile (currently logged in user)
router.get('/profile', authenticateToken, async (req, res) => {

  try {
    const [users] = await pool.query('SELECT id, username, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(users[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving profile', error: err.message });
  }
});

// Admin-only: Get all users
router.get('/users', authenticateToken, authorizeRoles('admin', 'manager'), async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, username, role, created_at FROM users ORDER BY created_at DESC');
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving users', error: err.message });
  }
});

// Admin-only: Update user role
router.put('/users/:id/role', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { role } = req.body;
  const { id } = req.params;

  const allowedRoles = ['admin', 'manager', 'cashier'];
  if (!role || !allowedRoles.includes(role.toLowerCase())) {
    return res.status(400).json({ message: 'Valid role is required (admin, manager, cashier)' });
  }

  try {
    const [result] = await pool.query('UPDATE users SET role = ? WHERE id = ?', [role.toLowerCase(), id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ message: `User role updated to ${role} successfully` });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating user role', error: err.message });
  }
});

module.exports = router;
