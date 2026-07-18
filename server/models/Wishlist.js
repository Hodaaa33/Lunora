const { query } = require('../config/db');

async function findByUser(userId) {
  const result = await query(
    `SELECT p.*, w.created_at AS wishlisted_at
     FROM wishlist_items w JOIN products p ON p.id = w.product_id
     WHERE w.user_id = $1 ORDER BY w.created_at DESC`,
    [userId]
  );
  return result.rows;
}

async function exists(userId, productId) {
  const result = await query('SELECT 1 FROM wishlist_items WHERE user_id = $1 AND product_id = $2', [userId, productId]);
  return result.rowCount > 0;
}

async function add(userId, productId) {
  await query(
    'INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [userId, productId]
  );
}

async function remove(userId, productId) {
  await query('DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2', [userId, productId]);
}

module.exports = { findByUser, exists, add, remove };
