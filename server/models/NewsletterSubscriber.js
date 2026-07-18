const { query } = require('../config/db');

async function subscribe(email) {
  const result = await query(
    `INSERT INTO newsletter_subscribers (email) VALUES ($1)
     ON CONFLICT (email) DO NOTHING RETURNING *`,
    [email]
  );
  return result.rows[0] || null;
}

module.exports = { subscribe };
