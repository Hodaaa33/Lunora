const { query } = require('../config/db');

// Whitelisted so a user-supplied ?sort= value can never be interpolated
// straight into SQL — only these exact column expressions are reachable.
const SORT_OPTIONS = {
  newest: 'p.created_at DESC',
  'price-asc': 'p.price ASC',
  'price-desc': 'p.price DESC',
  'name-asc': 'p.name ASC',
};

function buildFilters({ categorySlug, search }) {
  const conditions = [];
  const params = [];

  if (categorySlug) {
    params.push(categorySlug);
    conditions.push(`c.slug = $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`p.name ILIKE $${params.length}`);
  }

  return { where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '', params };
}

async function findAll({ categorySlug, search, sort = 'newest', page = 1, perPage = 12 } = {}) {
  const { where, params } = buildFilters({ categorySlug, search });
  const orderBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;
  const offset = (page - 1) * perPage;

  const result = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${where}
     ORDER BY ${orderBy}
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, perPage, offset]
  );
  return result.rows;
}

async function count({ categorySlug, search } = {}) {
  const { where, params } = buildFilters({ categorySlug, search });
  const result = await query(
    `SELECT COUNT(*)::int AS total
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${where}`,
    params
  );
  return result.rows[0].total;
}

async function findFeatured(limit = 4) {
  const result = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.is_featured = true ORDER BY p.created_at DESC LIMIT $1`,
    [limit]
  );
  return result.rows;
}

async function findBestSellers(limit = 4) {
  const result = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.is_best_seller = true ORDER BY p.created_at DESC LIMIT $1`,
    [limit]
  );
  return result.rows;
}

async function findBySlug(slug) {
  const result = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.slug = $1`,
    [slug]
  );
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await query('SELECT * FROM products WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function findRelated(categoryId, excludeProductId, limit = 4) {
  const result = await query(
    `SELECT * FROM products WHERE category_id = $1 AND id != $2 LIMIT $3`,
    [categoryId, excludeProductId, limit]
  );
  return result.rows;
}

async function create(data) {
  const result = await query(
    `INSERT INTO products
      (category_id, name, slug, description, price, compare_at_price, stock_quantity, image_url, gallery_images, is_featured, is_best_seller)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [
      data.categoryId, data.name, data.slug, data.description, data.price,
      data.compareAtPrice || null, data.stockQuantity, data.imageUrl,
      data.galleryImages || [], data.isFeatured || false, data.isBestSeller || false,
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await query(
    `UPDATE products SET
      category_id = $1, name = $2, slug = $3, description = $4, price = $5,
      compare_at_price = $6, stock_quantity = $7, image_url = $8,
      gallery_images = $9, is_featured = $10, is_best_seller = $11, updated_at = now()
     WHERE id = $12 RETURNING *`,
    [
      data.categoryId, data.name, data.slug, data.description, data.price,
      data.compareAtPrice || null, data.stockQuantity, data.imageUrl,
      data.galleryImages || [], data.isFeatured || false, data.isBestSeller || false, id,
    ]
  );
  return result.rows[0];
}

async function remove(id) {
  await query('DELETE FROM products WHERE id = $1', [id]);
}

module.exports = {
  findAll, count, findFeatured, findBestSellers, findBySlug, findById,
  findRelated, create, update, remove, SORT_OPTIONS,
};
