const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all customers
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM customers ORDER BY name ASC');
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving customers', error: err.message });
  }
});

// Get a customer by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving customer', error: err.message });
  }
});

// Create a new customer
router.post('/', authenticateToken, async (req, res) => {
  const { name, email, phone, address } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Customer name is required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)',
      [name, email || null, phone || null, address || null]
    );
    res.status(201).json({
      message: 'Customer added successfully',
      customer: { id: result.insertId, name, email, phone, address }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error adding customer', error: err.message });
  }
});

// Update customer details
router.put('/:id', authenticateToken, async (req, res) => {
  const { name, email, phone, address } = req.body;
  const { id } = req.params;

  if (!name) {
    return res.status(400).json({ message: 'Customer name is required' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE customers SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?',
      [name, email || null, phone || null, address || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.status(200).json({
      message: 'Customer updated successfully',
      customer: { id, name, email, phone, address }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating customer', error: err.message });
  }
});

// Delete a customer (Only Admin and Manager)
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'manager'), async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM customers WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.status(200).json({ message: 'Customer deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting customer', error: err.message });
  }
});

module.exports = router;
