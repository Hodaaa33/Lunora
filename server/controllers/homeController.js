const Product = require('../models/Product');
const Category = require('../models/Category');

exports.showHome = async (req, res) => {
  const [featured, bestSellers, categories] = await Promise.all([
    Product.findFeatured(4),
    Product.findBestSellers(6),
    Category.findAll(),
  ]);

  res.render('index', {
    pageTitle: 'Elegant Shopping. Timeless Style.',
    featured,
    bestSellers,
    categories,
  });
};
