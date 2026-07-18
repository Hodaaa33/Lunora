const { query } = require('../config/db');

async function findAll() {
  const result = await query('SELECT * FROM categories ORDER BY name ASC');
  return result.rows;
}

async function findBySlug(slug) {
  const result = await query('SELECT * FROM categories WHERE slug = $1', [slug]);
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await query('SELECT * FROM categories WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function create({ name, slug, description }) {
  const result = await query(
    'INSERT INTO categories (name, slug, description) VALUES ($1, $2, $3) RETURNING *',
    [name, slug, description || null]
  );
  return result.rows[0];
}

async function update(id, { name, slug, description }) {
  const result = await query(
    'UPDATE categories SET name = $1, slug = $2, description = $3 WHERE id = $4 RETURNING *',
    [name, slug, description || null, id]
  );
  return result.rows[0];
}

async function remove(id) {
  await query('DELETE FROM categories WHERE id = $1', [id]);
}

module.exports = { findAll, findBySlug, findById, create, update, remove };
