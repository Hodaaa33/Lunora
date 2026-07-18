const { query } = require('../config/db');

async function findByUser(userId) {
  const result = await query(
    'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
    [userId]
  );
  return result.rows;
}

async function findById(id) {
  const result = await query('SELECT * FROM addresses WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function create(userId, data) {
  const result = await query(
    `INSERT INTO addresses
      (user_id, label, full_name, address_line1, address_line2, city, state, postal_code, country, phone, is_default)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [
      userId, data.label || 'Home', data.fullName, data.addressLine1, data.addressLine2 || null,
      data.city, data.state, data.postalCode, data.country, data.phone || null, data.isDefault || false,
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await query(
    `UPDATE addresses SET
      label = $1, full_name = $2, address_line1 = $3, address_line2 = $4, city = $5,
      state = $6, postal_code = $7, country = $8, phone = $9, is_default = $10
     WHERE id = $11 RETURNING *`,
    [
      data.label || 'Home', data.fullName, data.addressLine1, data.addressLine2 || null,
      data.city, data.state, data.postalCode, data.country, data.phone || null, data.isDefault || false, id,
    ]
  );
  return result.rows[0];
}

async function remove(id) {
  await query('DELETE FROM addresses WHERE id = $1', [id]);
}

async function setDefault(userId, id) {
  await query('UPDATE addresses SET is_default = false WHERE user_id = $1', [userId]);
  await query('UPDATE addresses SET is_default = true WHERE id = $1', [id]);
}

module.exports = { findByUser, findById, create, update, remove, setDefault };
