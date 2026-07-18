const Product = require('../models/Product');
const Review = require('../models/Review');
const Wishlist = require('../models/Wishlist');

async function loadProductPageData(product, req) {
  const [related, reviews, reviewSummary, isWishlisted] = await Promise.all([
    Product.findRelated(product.category_id, product.id, 4),
    Review.findByProduct(product.id),
    Review.getSummary(product.id),
    req.session.user ? Wishlist.exists(req.session.user.id, product.id) : false,
  ]);
  return { related, reviews, reviewSummary, isWishlisted };
}

exports.showProduct = async (req, res) => {
  const product = await Product.findBySlug(req.params.slug);
  if (!product) {
    return res.status(404).render('404', { pageTitle: 'Product Not Found' });
  }

  const data = await loadProductPageData(product, req);
  const userReview = req.session.user
    ? await Review.findByUserAndProduct(req.session.user.id, product.id)
    : null;

  res.render('shop/product', { pageTitle: product.name, product, userReview, errors: [], ...data });
};

exports.submitReview = async (req, res) => {
  const product = await Product.findBySlug(req.params.slug);
  if (!product) {
    return res.status(404).render('404', { pageTitle: 'Product Not Found' });
  }

  const rating = parseInt(req.body.rating, 10);
  const bodyText = (req.body.body || '').trim();
  const title = (req.body.title || '').trim();
  const errors = [];

  if (!rating || rating < 1 || rating > 5) errors.push('Please select a rating between 1 and 5.');
  if (bodyText.length < 10) errors.push('Please write at least 10 characters for your review.');

  if (errors.length === 0) {
    const existing = await Review.findByUserAndProduct(req.session.user.id, product.id);
    if (existing) errors.push('You have already reviewed this product.');
  }

  if (errors.length > 0) {
    const data = await loadProductPageData(product, req);
    return res.status(400).render('shop/product', {
      pageTitle: product.name, product, userReview: null, errors, ...data,
    });
  }

  await Review.create({ productId: product.id, userId: req.session.user.id, rating, title, body: bodyText });
  res.redirect(`/product/${product.slug}#reviews`);
};
