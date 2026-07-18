const Product = require('../models/Product');

const SHIPPING_THRESHOLD = 150;
const SHIPPING_COST = 12;

// Cart lives in the session, not its own table — it's temporary until checkout.
function getCart(req) {
  if (!req.session.cart) {
    req.session.cart = [];
  }
  return req.session.cart;
}

function countItems(cart) {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function calculateTotals(cart) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = cart.length === 0 || subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  return { subtotal, shipping, total: subtotal + shipping };
}

exports.showCart = (req, res) => {
  const cart = getCart(req);
  res.render('cart', {
    pageTitle: 'Your Cart',
    cart,
    shippingThreshold: SHIPPING_THRESHOLD,
    ...calculateTotals(cart),
  });
};

exports.addToCart = async (req, res) => {
  const productId = parseInt(req.body.productId, 10);
  const requestedQty = Math.max(parseInt(req.body.quantity, 10) || 1, 1);

  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  const cart = getCart(req);
  const existing = cart.find((item) => item.productId === productId);
  const newQty = Math.min((existing ? existing.quantity : 0) + requestedQty, product.stock_quantity);

  if (existing) {
    existing.quantity = newQty;
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      image: product.image_url,
      quantity: newQty,
    });
  }

  res.json({ message: `${product.name} added to your cart.`, cartCount: countItems(cart) });
};

exports.updateItem = async (req, res) => {
  const productId = parseInt(req.body.productId, 10);
  const requestedQty = parseInt(req.body.quantity, 10);
  const cart = getCart(req);
  const item = cart.find((i) => i.productId === productId);

  if (!item) {
    return res.status(404).json({ message: 'Item not in cart.' });
  }

  if (requestedQty <= 0) {
    req.session.cart = cart.filter((i) => i.productId !== productId);
    const updatedCart = getCart(req);
    return res.json({ ...calculateTotals(updatedCart), cartCount: countItems(updatedCart), removed: true });
  }

  // Re-check live stock rather than trusting the requested quantity, so a
  // shopper can't type "999" into the quantity box and buy more than exists.
  const product = await Product.findById(productId);
  item.quantity = Math.min(requestedQty, product ? product.stock_quantity : requestedQty);

  const updatedCart = getCart(req);
  res.json({ ...calculateTotals(updatedCart), cartCount: countItems(updatedCart), quantity: item.quantity });
};

exports.removeItem = (req, res) => {
  const productId = parseInt(req.body.productId, 10);
  req.session.cart = getCart(req).filter((i) => i.productId !== productId);

  const updatedCart = getCart(req);
  res.json({ ...calculateTotals(updatedCart), cartCount: countItems(updatedCart), removed: true });
};

module.exports.getCart = getCart;
module.exports.countItems = countItems;
module.exports.calculateTotals = calculateTotals;
