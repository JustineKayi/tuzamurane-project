const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createAdmin() {
  const pool = await mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'tuzamurane_sims_db',
  });

  const hash = await bcrypt.hash('admin123', 10);
  const valid = await bcrypt.compare('admin123', hash);

  if (!valid) {
    console.log('ERROR: Hash verification failed!');
    process.exit(1);
  }

  await pool.query('DELETE FROM users WHERE username = ?', ['admin']);
  await pool.query(
    'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
    ['admin', hash, 'admin']
  );

  console.log('');
  console.log('Admin user created!');
  console.log('Username : admin');
  console.log('Password : admin123');
  console.log('');

  await pool.end();
}

createAdmin().catch(err => {
  console.error('Failed:', err.message);
  process.exit(1);
});
