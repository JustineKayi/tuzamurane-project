const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// GET all sales transactions (Sales History)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.*, c.name as customer_name, u.username as cashier_name 
      FROM sales s 
      LEFT JOIN customers c ON s.customer_id = c.id 
      LEFT JOIN users u ON s.user_id = u.id 
      ORDER BY s.sale_date DESC
    `);
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving sales history', error: err.message });
  }
});

// GET specific sale details (For generating a receipt)
router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    // 1. Get sale header
    const [saleRows] = await pool.query(`
      SELECT s.*, c.name as customer_name, c.phone as customer_phone, u.username as cashier_name 
      FROM sales s 
      LEFT JOIN customers c ON s.customer_id = c.id 
      LEFT JOIN users u ON s.user_id = u.id 
      WHERE s.id = ?
    `, [id]);

    if (saleRows.length === 0) {
      return res.status(404).json({ message: 'Sale transaction not found' });
    }

    // 2. Get sale items
    const [itemRows] = await pool.query(`
      SELECT si.*, p.name as product_name 
      FROM sale_items si 
      LEFT JOIN products p ON si.product_id = p.id 
      WHERE si.sale_id = ?
    `, [id]);

    res.status(200).json({
      sale: saleRows[0],
      items: itemRows
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving sale details', error: err.message });
  }
});

// POST: Record a new sales transaction (Transaction with Commit/Rollback)
router.post('/', authenticateToken, async (req, res) => {
  const { customer_id, items } = req.body; // items is array of { product_id, quantity }
  const userId = req.user.id;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Sales items are required' });
  }

  // Get a connection for the transaction
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    let totalAmount = 0;
    const itemsToInsert = [];

    // 1. Validate products, prices, and stock levels
    for (const item of items) {
      const { product_id, quantity } = item;

      if (!product_id || !quantity || quantity <= 0) {
        throw new Error('Invalid product ID or quantity');
      }

      // Lock row for writing to prevent race conditions during concurrent checkouts
      const [products] = await connection.query(
        'SELECT id, name, price, stock_quantity FROM products WHERE id = ? FOR UPDATE',
        [product_id]
      );

      if (products.length === 0) {
        throw new Error(`Product with ID ${product_id} not found`);
      }

      const product = products[0];

      if (product.stock_quantity < quantity) {
        throw new Error(`Insufficient stock for product: ${product.name}. Available: ${product.stock_quantity}, Requested: ${quantity}`);
      }

      const itemSubtotal = product.price * quantity;
      totalAmount += itemSubtotal;

      itemsToInsert.push({
        product_id,
        quantity,
        unit_price: product.price,
        subtotal: itemSubtotal
      });

      // Update product stock
      await connection.query(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [quantity, product_id]
      );
    }

    // 2. Generate a unique receipt number
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randStr = Math.floor(1000 + Math.random() * 9000);
    const receiptNumber = `REC-${dateStr}-${randStr}`;

    // 3. Insert sale header
    const [saleResult] = await connection.query(
      'INSERT INTO sales (customer_id, user_id, total_amount, receipt_number) VALUES (?, ?, ?, ?)',
      [customer_id || null, userId, totalAmount, receiptNumber]
    );

    const saleId = saleResult.insertId;

    // 4. Insert sale items
    for (const item of itemsToInsert) {
      await connection.query(
        'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [saleId, item.product_id, item.quantity, item.unit_price]
      );
    }

    // Commit transaction
    await connection.commit();

    res.status(201).json({
      message: 'Sale transaction recorded successfully',
      saleId,
      receiptNumber,
      totalAmount
    });

  } catch (err) {
    // Rollback transaction on failure
    await connection.rollback();
    res.status(400).json({ message: 'Failed to record sale transaction', error: err.message });
  } finally {
    // Release connection back to pool
    connection.release();
  }
});

module.exports = router;
