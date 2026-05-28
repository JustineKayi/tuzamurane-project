const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter to allow only images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedTypes.test(file.mimetype);

  if (ext && mime) {
    return cb(null, true);
  }
  cb(new Error('Only images (jpg, jpeg, png, gif, webp) are allowed!'));
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

// Helper to delete image from disk
const deleteImage = (imageUrl) => {
  if (!imageUrl) return;
  const fileName = imageUrl.replace('/uploads/', '');
  const filePath = path.join(uploadDir, fileName);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error('Failed to delete image file:', filePath, err.message);
    }
  }
};

// GET all products (includes supplier name)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, s.name as supplier_name 
      FROM products p 
      LEFT JOIN suppliers s ON p.supplier_id = s.id 
      ORDER BY p.name ASC
    `);
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving products', error: err.message });
  }
});

// GET specific product by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving product', error: err.message });
  }
});

// POST: Create a product (with optional image upload)
router.post('/', authenticateToken, upload.single('image'), async (req, res) => {
  const { name, description, price, stock_quantity, supplier_id } = req.body;

  if (!name || price === undefined || stock_quantity === undefined) {
    // If upload was made, delete it because request failed
    if (req.file) deleteImage(`/uploads/${req.file.filename}`);
    return res.status(400).json({ message: 'Name, price, and stock_quantity are required' });
  }

  let imageUrl = null;
  if (req.file) {
    imageUrl = `/uploads/${req.file.filename}`;
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO products (name, description, price, stock_quantity, image_url, supplier_id) VALUES (?, ?, ?, ?, ?, ?)',
      [
        name,
        description || null,
        parseFloat(price),
        parseInt(stock_quantity),
        imageUrl,
        supplier_id ? parseInt(supplier_id) : null
      ]
    );

    res.status(201).json({
      message: 'Product created successfully',
      product: {
        id: result.insertId,
        name,
        description,
        price: parseFloat(price),
        stock_quantity: parseInt(stock_quantity),
        image_url: imageUrl,
        supplier_id: supplier_id ? parseInt(supplier_id) : null
      }
    });
  } catch (err) {
    if (req.file) deleteImage(`/uploads/${req.file.filename}`);
    res.status(500).json({ message: 'Server error creating product', error: err.message });
  }
});

// PUT: Update a product (with optional new image upload)
router.put('/:id', authenticateToken, upload.single('image'), async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock_quantity, supplier_id } = req.body;

  if (!name || price === undefined || stock_quantity === undefined) {
    if (req.file) deleteImage(`/uploads/${req.file.filename}`);
    return res.status(400).json({ message: 'Name, price, and stock_quantity are required' });
  }

  try {
    // Get existing product to check for existing image
    const [existing] = await pool.query('SELECT image_url FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      if (req.file) deleteImage(`/uploads/${req.file.filename}`);
      return res.status(404).json({ message: 'Product not found' });
    }

    let imageUrl = existing[0].image_url;
    if (req.file) {
      // Delete old image
      if (imageUrl) {
        deleteImage(imageUrl);
      }
      imageUrl = `/uploads/${req.file.filename}`;
    }

    await pool.query(
      'UPDATE products SET name = ?, description = ?, price = ?, stock_quantity = ?, image_url = ?, supplier_id = ? WHERE id = ?',
      [
        name,
        description || null,
        parseFloat(price),
        parseInt(stock_quantity),
        imageUrl,
        supplier_id ? parseInt(supplier_id) : null,
        id
      ]
    );

    res.status(200).json({
      message: 'Product updated successfully',
      product: {
        id: parseInt(id),
        name,
        description,
        price: parseFloat(price),
        stock_quantity: parseInt(stock_quantity),
        image_url: imageUrl,
        supplier_id: supplier_id ? parseInt(supplier_id) : null
      }
    });
  } catch (err) {
    if (req.file) deleteImage(`/uploads/${req.file.filename}`);
    res.status(500).json({ message: 'Server error updating product', error: err.message });
  }
});

// DELETE: Delete a product (Only Admin and Manager)
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'manager'), async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT image_url FROM products WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const imageUrl = rows[0].image_url;

    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Delete image if query was successful
    if (imageUrl) {
      deleteImage(imageUrl);
    }

    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error deleting product', error: err.message });
  }
});

module.exports = router;
