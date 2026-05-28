const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Customers Report (list of customers, number of purchases, total spent)
router.get('/customers', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT 
        c.id, 
        c.name, 
        c.email, 
        c.phone, 
        c.address, 
        COUNT(s.id) as total_orders, 
        COALESCE(SUM(s.total_amount), 0) as total_spent 
      FROM customers c 
      LEFT JOIN sales s ON c.id = s.customer_id 
      GROUP BY c.id 
      ORDER BY total_spent DESC
    `;
    const [rows] = await pool.query(query);
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error generating customers report', error: err.message });
  }
});

// Products Report (list of products, stock level, total quantity sold, revenue)
router.get('/products', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT 
        p.id, 
        p.name, 
        p.price, 
        p.stock_quantity, 
        COALESCE(SUM(si.quantity), 0) as units_sold, 
        COALESCE(SUM(si.subtotal), 0) as total_revenue,
        s.name as supplier_name
      FROM products p 
      LEFT JOIN sale_items si ON p.id = si.product_id 
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      GROUP BY p.id 
      ORDER BY units_sold DESC
    `;
    const [rows] = await pool.query(query);
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error generating products report', error: err.message });
  }
});

// Suppliers Report (list of suppliers, count of products supplied, and active contact info)
router.get('/suppliers', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT 
        sup.id, 
        sup.name, 
        sup.contact_name, 
        sup.email, 
        sup.phone, 
        sup.address, 
        COUNT(p.id) as products_count,
        COALESCE(SUM(p.stock_quantity), 0) as total_stock_provided
      FROM suppliers sup 
      LEFT JOIN products p ON sup.id = p.supplier_id 
      GROUP BY sup.id 
      ORDER BY sup.name ASC
    `;
    const [rows] = await pool.query(query);
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error generating suppliers report', error: err.message });
  }
});

// Sales Summary Report (total revenue, order counts, and grouping by day)
router.get('/summary', authenticateToken, async (req, res) => {
  try {
    // 1. Overall stats
    const [stats] = await pool.query(`
      SELECT 
        COUNT(id) as total_transactions, 
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COALESCE(AVG(total_amount), 0) as average_order_value 
      FROM sales
    `);

    // 2. Daily revenue summary
    const [dailySales] = await pool.query(`
      SELECT 
        DATE_FORMAT(sale_date, '%Y-%m-%d') as sale_date, 
        COUNT(id) as transactions_count, 
        SUM(total_amount) as daily_revenue 
      FROM sales 
      GROUP BY DATE_FORMAT(sale_date, '%Y-%m-%d') 
      ORDER BY sale_date DESC 
      LIMIT 30
    `);

    // 3. Category/Product breakdown (top products)
    const [topProducts] = await pool.query(`
      SELECT 
        p.name, 
        SUM(si.quantity) as quantity_sold, 
        SUM(si.subtotal) as total_revenue 
      FROM sale_items si 
      JOIN products p ON si.product_id = p.id 
      GROUP BY p.id 
      ORDER BY quantity_sold DESC 
      LIMIT 5
    `);

    res.status(200).json({
      overview: stats[0],
      dailySales,
      topProducts
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error generating sales report', error: err.message });
  }
});

module.exports = router;
