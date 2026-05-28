const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all suppliers
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM suppliers ORDER BY name ASC');
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving suppliers', error: err.message });
  }
});

// Get a supplier by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving supplier', error: err.message });
  }
});

// Create a new supplier
router.post('/', authenticateToken, async (req, res) => {
  const { name, contact_name, email, phone, address } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Supplier name is required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO suppliers (name, contact_name, email, phone, address) VALUES (?, ?, ?, ?, ?)',
      [name, contact_name || null, email || null, phone || null, address || null]
    );
    res.status(201).json({
      message: 'Supplier added successfully',
      supplier: { id: result.insertId, name, contact_name, email, phone, address }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error adding supplier', error: err.message });
  }
});

// Update supplier details
router.put('/:id', authenticateToken, async (req, res) => {
  const { name, contact_name, email, phone, address } = req.body;
  const { id } = req.params;

  if (!name) {
    return res.status(400).json({ message: 'Supplier name is required' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE suppliers SET name = ?, contact_name = ?, email = ?, phone = ?, address = ? WHERE id = ?',
      [name, contact_name || null, email || null, phone || null, address || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    res.status(200).json({
      message: 'Supplier updated successfully',
      supplier: { id, name, contact_name, email, phone, address }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating supplier', error: err.message });
  }
});

// Delete a supplier (Only Admin and Manager)
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'manager'), async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM suppliers WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    res.status(200).json({ message: 'Supplier deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting supplier', error: err.message });
  }
});

module.exports = router;
