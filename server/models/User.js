const { query } = require('../config/db');

async function create({ fullName, email, passwordHash, phone }) {
  const result = await query(
    `INSERT INTO users (full_name, email, password_hash, phone)
     VALUES ($1, $2, $3, $4)
     RETURNING id, full_name, email, role, phone, created_at`,
    [fullName, email, passwordHash, phone || null]
  );
  return result.rows[0];
}

// Includes password_hash — used only during login, to verify the submitted password.
async function findByEmail(email) {
  const result = await query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await query(
    'SELECT id, full_name, email, role, phone, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}

async function updateProfile(id, { fullName, phone }) {
  const result = await query(
    `UPDATE users SET full_name = $1, phone = $2, updated_at = now()
     WHERE id = $3
     RETURNING id, full_name, email, role, phone`,
    [fullName, phone || null, id]
  );
  return result.rows[0];
}

async function updatePassword(id, passwordHash) {
  await query('UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2', [passwordHash, id]);
}

async function findAll() {
  const result = await query(
    'SELECT id, full_name, email, role, phone, created_at FROM users ORDER BY created_at DESC'
  );
  return result.rows;
}

module.exports = { create, findByEmail, findById, updateProfile, updatePassword, findAll };
