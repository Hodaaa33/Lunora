// Run with: npm run seed. Safe to re-run — rebuilds the catalog tables but
// never touches users, so real accounts/orders survive.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool, query } = require('../config/db');

const ADMIN_EMAIL = 'admin@lunora.com';
const ADMIN_PASSWORD = 'AdminPass123!';

const categories = [
  { name: 'Bags', slug: 'bags', description: 'Structured totes, crossbodies, and travel pieces in full-grain leather.' },
  { name: 'Jewelry', slug: 'jewelry', description: 'Gold-vermeil and freshwater pearl pieces designed to be worn every day.' },
  { name: 'Ready-to-Wear', slug: 'ready-to-wear', description: 'Considered essentials cut from silk, wool, and linen.' },
  { name: 'Footwear', slug: 'footwear', description: 'Leather loafers and sandals built on comfortable, timeless lasts.' },
  { name: 'Accessories', slug: 'accessories', description: 'The finishing details — scarves, belts, and small leather goods.' },
  { name: 'Home', slug: 'home', description: 'Candles and textiles for a considered, quietly luxurious home.' },
];

const products = [
  // Bags
  { slug: 'cassian-tote', name: 'The Cassian Tote', category: 'bags', price: 228.0, compareAt: null, stock: 24, featured: true, bestSeller: false,
    description: 'A structured tote in full-grain Italian leather, built around a wide open top and an interior zip pocket for the everyday carry. Handles are hand-stitched and burnished at the edge for a finish that only improves with wear.' },
  { slug: 'mira-crossbody', name: 'Mira Crossbody', category: 'bags', price: 168.0, compareAt: null, stock: 31, featured: false, bestSeller: false,
    description: 'A compact crossbody in soft nappa leather with an adjustable strap and a magnetic top closure. Sized to carry a phone, cards, and keys without the bulk.' },
  { slug: 'weekend-duffel', name: 'The Weekend Duffel', category: 'bags', price: 248.0, compareAt: null, stock: 14, featured: true, bestSeller: false,
    description: 'Waxed canvas paired with leather trim and reinforced base stitching, built for short trips. A detachable shoulder strap and interior shoe pocket keep it practical without losing its shape.' },

  // Jewelry
  { slug: 'linear-gold-hoops', name: 'Linear Gold Hoops', category: 'jewelry', price: 58.0, compareAt: null, stock: 40, featured: false, bestSeller: true,
    description: '14k gold-vermeil hoops with a flattened, architectural profile that catches the light differently than a round wire. Hypoallergenic posts, finished by hand.' },
  { slug: 'signet-ring', name: 'The Signet Ring', category: 'jewelry', price: 72.0, compareAt: null, stock: 22, featured: false, bestSeller: false,
    description: 'A brushed gold-vermeil signet with a smooth, unengraved face, left open for a monogram or worn plain. Solid weight without sitting heavy on the hand.' },
  { slug: 'pearl-drop-necklace', name: 'Pearl Drop Necklace', category: 'jewelry', price: 84.0, compareAt: null, stock: 27, featured: true, bestSeller: false,
    description: 'A single freshwater pearl suspended from a fine gold-vermeil chain, sized to sit just below the collarbone. Pairs equally well with a t-shirt or an evening neckline.' },
  { slug: 'stacking-band-set', name: 'Stacking Band Set', category: 'jewelry', price: 65.0, compareAt: null, stock: 35, featured: false, bestSeller: true,
    description: 'Three thin gold-vermeil bands — one polished, one twisted, one hammered — meant to be worn together or separately. Sold as a set of three.' },

  // Ready-to-Wear
  { slug: 'column-dress', name: 'The Column Dress', category: 'ready-to-wear', price: 148.0, compareAt: null, stock: 18, featured: true, bestSeller: false,
    description: 'A bias-cut slip dress in a silk-blend that skims rather than clings, with adjustable straps and a midi length. Cut from a single continuous panel to minimize seams.' },
  { slug: 'wide-leg-linen-trouser', name: 'Wide-Leg Linen Trouser', category: 'ready-to-wear', price: 118.0, compareAt: null, stock: 26, featured: false, bestSeller: false,
    description: 'High-waisted and cut from washed European linen, with a relaxed wide leg that softens with every wear. Side pockets deep enough to actually use.' },
  { slug: 'essential-turtleneck', name: 'The Essential Turtleneck', category: 'ready-to-wear', price: 98.0, compareAt: null, stock: 33, featured: false, bestSeller: true,
    description: 'A fine-ribbed merino wool turtleneck, cut close without restricting movement. Breathable enough to wear as a base layer, substantial enough to wear alone.' },
  { slug: 'oversized-wool-coat', name: 'Oversized Wool Coat', category: 'ready-to-wear', price: 328.0, compareAt: null, stock: 9, featured: true, bestSeller: false,
    description: 'A double-breasted coat in a heavyweight wool-blend, cut oversized through the shoulder with a dropped sleeve. Horn-effect buttons and a half-belt at the back.' },
  { slug: 'silk-camisole', name: 'Silk Camisole', category: 'ready-to-wear', price: 78.0, compareAt: null, stock: 29, featured: false, bestSeller: false,
    description: 'A bias-cut camisole in washable mulberry silk, finished with narrow adjustable straps. Layers cleanly under a blazer or worn alone.' },

  // Footwear
  { slug: 'milan-loafer', name: 'The Milan Loafer', category: 'footwear', price: 198.0, compareAt: null, stock: 20, featured: false, bestSeller: true,
    description: 'A penny loafer built on a leather sole with a stacked block heel, hand-finished in a soft calfskin. Structured enough to hold its shape, supple enough to wear without breaking in.' },
  { slug: 'ankle-strap-sandal', name: 'Ankle Strap Sandal', category: 'footwear', price: 158.0, compareAt: 188.0, stock: 16, featured: false, bestSeller: false,
    description: 'A leather block-heel sandal with a slim ankle strap and a cushioned footbed. The heel height is kept low enough for all-day wear.' },

  // Accessories
  { slug: 'cashmere-scarf', name: 'Cashmere Scarf', category: 'accessories', price: 128.0, compareAt: null, stock: 21, featured: true, bestSeller: false,
    description: 'A ribbed scarf in pure Mongolian cashmere, oversized enough to double-wrap. Fringed edges are hand-finished, not machine-cut.' },
  { slug: 'structured-belt', name: 'The Structured Belt', category: 'accessories', price: 88.0, compareAt: null, stock: 25, featured: false, bestSeller: false,
    description: 'A waist belt in vegetable-tanned leather with a brushed brass buckle that darkens naturally over time. Cut wide enough to define, not cinch.' },
  { slug: 'leather-card-holder', name: 'Leather Card Holder', category: 'accessories', price: 62.0, compareAt: 72.0, stock: 38, featured: false, bestSeller: true,
    description: 'A slim card holder in vegetable-tanned leather with four card slots and a center pocket for folded bills. Slim enough for a front pocket.' },
  { slug: 'silk-hair-scarf', name: 'Silk Hair Scarf', category: 'accessories', price: 48.0, compareAt: null, stock: 30, featured: false, bestSeller: false,
    description: 'A square silk scarf finished with hand-rolled edges, sized to wear in the hair, around the neck, or tied to a bag strap.' },

  // Home
  { slug: 'fig-cedar-candle', name: 'Fig & Cedar Candle', category: 'home', price: 42.0, compareAt: null, stock: 44, featured: false, bestSeller: false,
    description: 'A soy-coconut wax candle in fig, cedar, and a trace of black pepper, poured into a reusable ribbed glass vessel. Roughly 45 hours of burn time.' },
  { slug: 'linen-throw-blanket', name: 'Linen Throw Blanket', category: 'home', price: 96.0, compareAt: null, stock: 17, featured: false, bestSeller: false,
    description: 'A stonewashed linen throw, woven with a heavier hand than typical apparel linen so it drapes rather than creases. Finished with a frayed edge.' },
];

async function main() {
  console.log('Applying schema...');
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await query(schema);

  console.log('Clearing existing catalog data...');
  await query(
    'TRUNCATE wishlist_items, reviews, order_items, orders, addresses, products, categories RESTART IDENTITY CASCADE'
  );

  console.log('Inserting categories...');
  const categoryIds = {};
  for (const cat of categories) {
    const result = await query(
      'INSERT INTO categories (name, slug, description) VALUES ($1, $2, $3) RETURNING id',
      [cat.name, cat.slug, cat.description]
    );
    categoryIds[cat.slug] = result.rows[0].id;
  }

  console.log('Inserting products...');
  for (const p of products) {
    await query(
      `INSERT INTO products
        (category_id, name, slug, description, price, compare_at_price, stock_quantity, image_url, gallery_images, is_featured, is_best_seller)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        categoryIds[p.category],
        p.name,
        p.slug,
        p.description,
        p.price,
        p.compareAt,
        p.stock,
        `/images/products/${p.slug}.jpg`,
        [`/images/products/${p.slug}-2.jpg`, `/images/products/${p.slug}-3.jpg`],
        p.featured,
        p.bestSeller,
      ]
    );
  }

  console.log('Ensuring a default admin account exists...');
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const adminResult = await query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ('Lunora Admin', $1, $2, 'admin')
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [ADMIN_EMAIL, passwordHash]
  );
  if (adminResult.rows[0]) {
    console.log(`Admin account created — email: ${ADMIN_EMAIL}, password: ${ADMIN_PASSWORD}`);
  } else {
    console.log('Admin account already exists, left unchanged.');
  }

  console.log(`Done: ${categories.length} categories, ${products.length} products inserted.`);
  await pool.end();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
