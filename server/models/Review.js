const { query } = require('../config/db');

async function findByProduct(productId) {
  const result = await query(
    `SELECT r.*, u.full_name AS user_name
     FROM reviews r JOIN users u ON u.id = r.user_id
     WHERE r.product_id = $1 ORDER BY r.created_at DESC`,
    [productId]
  );
  return result.rows;
}

async function findByUserAndProduct(userId, productId) {
  const result = await query('SELECT * FROM reviews WHERE user_id = $1 AND product_id = $2', [userId, productId]);
  return result.rows[0] || null;
}

async function create({ productId, userId, rating, title, body }) {
  const result = await query(
    'INSERT INTO reviews (product_id, user_id, rating, title, body) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [productId, userId, rating, title || null, body]
  );
  return result.rows[0];
}

async function getSummary(productId) {
  const result = await query(
    `SELECT COUNT(*)::int AS review_count, COALESCE(AVG(rating), 0)::numeric(2,1) AS average_rating
     FROM reviews WHERE product_id = $1`,
    [productId]
  );
  return result.rows[0];
}

module.exports = { findByProduct, findByUserAndProduct, create, getSummary };
