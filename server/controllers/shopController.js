const Product = require('../models/Product');
const Category = require('../models/Category');

const PER_PAGE = 12;

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A–Z' },
];

exports.showShop = async (req, res) => {
  const categorySlug = req.query.category || '';
  const search = (req.query.q || '').trim();
  const sort = SORT_OPTIONS.some((opt) => opt.value === req.query.sort) ? req.query.sort : 'newest';
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  const [products, total, categories] = await Promise.all([
    Product.findAll({ categorySlug, search, sort, page, perPage: PER_PAGE }),
    Product.count({ categorySlug, search }),
    Category.findAll(),
  ]);

  const totalPages = Math.max(Math.ceil(total / PER_PAGE), 1);
  const activeCategory = categories.find((c) => c.slug === categorySlug) || null;

  res.render('shop/index', {
    pageTitle: activeCategory ? activeCategory.name : 'Shop All',
    products,
    categories,
    total,
    totalPages,
    currentPage: page,
    categorySlug,
    search,
    sort,
    sortOptions: SORT_OPTIONS,
  });
};
