const { query, pool } = require('../config/db');

// Transaction: order + items + stock update must all succeed or all roll back.
async function createWithItems({ userId, items, subtotal, shippingCost, total, shipping }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const orderResult = await client.query(
      `INSERT INTO orders
        (user_id, subtotal, shipping_cost, total, shipping_full_name, shipping_address_line1,
         shipping_address_line2, shipping_city, shipping_state, shipping_postal_code, shipping_country)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [
        userId, subtotal, shippingCost, total, shipping.fullName, shipping.addressLine1,
        shipping.addressLine2 || null, shipping.city, shipping.state, shipping.postalCode, shipping.country,
      ]
    );
    const order = orderResult.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
         VALUES ($1,$2,$3,$4,$5)`,
        [order.id, item.productId, item.productName, item.unitPrice, item.quantity]
      );
      await client.query(
        'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2',
        [item.quantity, item.productId]
      );
    }

    await client.query('COMMIT');
    return order;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function findByUser(userId) {
  const result = await query('SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
  return result.rows;
}

async function findById(id) {
  const result = await query('SELECT * FROM orders WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function getItems(orderId) {
  const result = await query('SELECT * FROM order_items WHERE order_id = $1', [orderId]);
  return result.rows;
}

async function findAll({ status } = {}) {
  const params = [];
  let where = '';
  if (status) {
    params.push(status);
    where = `WHERE status = $${params.length}`;
  }
  const result = await query(`SELECT * FROM orders ${where} ORDER BY created_at DESC`, params);
  return result.rows;
}

async function updateStatus(id, status) {
  const result = await query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING *', [status, id]);
  return result.rows[0];
}

module.exports = { createWithItems, findByUser, findById, getItems, findAll, updateStatus };
