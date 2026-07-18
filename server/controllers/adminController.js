const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');

function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// Maps form fields to the DB's snake_case shape, for redisplaying the form after a validation error.
function bodyToProductShape(body, existingProduct) {
  return {
    name: body.name || '',
    category_id: body.categoryId ? parseInt(body.categoryId, 10) : null,
    description: body.description || '',
    price: body.price || '',
    compare_at_price: body.compareAtPrice || null,
    stock_quantity: body.stockQuantity || '',
    image_url: existingProduct ? existingProduct.image_url : null,
    is_featured: !!body.isFeatured,
    is_best_seller: !!body.isBestSeller,
  };
}

// ---- Overview ----

exports.showDashboard = async (req, res) => {
  const [productCount, orders, users] = await Promise.all([
    Product.count({}),
    Order.findAll({}),
    User.findAll(),
  ]);
  const revenue = orders.reduce((sum, o) => sum + Number(o.total), 0);

  res.render('admin/dashboard', {
    pageTitle: 'Admin Dashboard',
    activeTab: 'overview',
    stats: { productCount, orderCount: orders.length, userCount: users.length, revenue },
    recentOrders: orders.slice(0, 5),
  });
};

// ---- Products ----

exports.listProducts = async (req, res) => {
  const products = await Product.findAll({ perPage: 200 });
  res.render('admin/products', { pageTitle: 'Manage Products', activeTab: 'products', products });
};

exports.showNewProduct = async (req, res) => {
  const categories = await Category.findAll();
  res.render('admin/product-form', { pageTitle: 'Add Product', activeTab: 'products', categories, product: null, isEdit: false, errors: [] });
};

exports.createProduct = async (req, res) => {
  const { name, categoryId, description, price, compareAtPrice, stockQuantity, isFeatured, isBestSeller } = req.body;
  const errors = [];
  if (!name || !description || !price || !stockQuantity) errors.push('Please complete all required fields.');
  if (req.uploadError) errors.push(req.uploadError);
  else if (!req.file) errors.push('Please choose a product image.');

  if (errors.length > 0) {
    const categories = await Category.findAll();
    return res.status(400).render('admin/product-form', {
      pageTitle: 'Add Product', activeTab: 'products', categories, isEdit: false,
      product: bodyToProductShape(req.body, null), errors,
    });
  }

  let slug = slugify(name);
  if (await Product.findBySlug(slug)) {
    slug = `${slug}-${Date.now().toString().slice(-5)}`;
  }

  await Product.create({
    categoryId: categoryId || null,
    name,
    slug,
    description,
    price: parseFloat(price),
    compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : null,
    stockQuantity: parseInt(stockQuantity, 10),
    imageUrl: `/uploads/products/${req.file.filename}`,
    galleryImages: [],
    isFeatured: !!isFeatured,
    isBestSeller: !!isBestSeller,
  });

  res.redirect('/admin/products');
};

exports.showEditProduct = async (req, res) => {
  const product = await Product.findById(parseInt(req.params.id, 10));
  if (!product) return res.status(404).render('404', { pageTitle: 'Product Not Found' });
  const categories = await Category.findAll();
  res.render('admin/product-form', { pageTitle: 'Edit Product', activeTab: 'products', categories, product, isEdit: true, errors: [] });
};

exports.updateProduct = async (req, res) => {
  const product = await Product.findById(parseInt(req.params.id, 10));
  if (!product) return res.status(404).render('404', { pageTitle: 'Product Not Found' });

  const { name, categoryId, description, price, compareAtPrice, stockQuantity, isFeatured, isBestSeller } = req.body;
  const errors = [];
  if (!name || !description || !price || !stockQuantity) errors.push('Please complete all required fields.');
  if (req.uploadError) errors.push(req.uploadError);

  if (errors.length > 0) {
    const categories = await Category.findAll();
    return res.status(400).render('admin/product-form', {
      pageTitle: 'Edit Product', activeTab: 'products', categories, isEdit: true,
      product: { ...bodyToProductShape(req.body, product), id: product.id }, errors,
    });
  }

  // A new file is optional on edit — keep the existing image if none was uploaded.
  const imageUrl = req.file ? `/uploads/products/${req.file.filename}` : product.image_url;

  await Product.update(product.id, {
    categoryId: categoryId || null,
    name,
    slug: product.slug, // stable, so existing links/reviews/cart entries stay valid
    description,
    price: parseFloat(price),
    compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : null,
    stockQuantity: parseInt(stockQuantity, 10),
    imageUrl,
    galleryImages: product.gallery_images,
    isFeatured: !!isFeatured,
    isBestSeller: !!isBestSeller,
  });

  res.redirect('/admin/products');
};

exports.deleteProduct = async (req, res) => {
  await Product.remove(parseInt(req.params.id, 10));
  res.redirect('/admin/products');
};

// ---- Categories ----

exports.listCategories = async (req, res) => {
  const categories = await Category.findAll();
  res.render('admin/categories', { pageTitle: 'Manage Categories', activeTab: 'categories', categories, errors: [] });
};

exports.createCategory = async (req, res) => {
  const { name, description } = req.body;
  const errors = [];
  if (!name || !name.trim()) errors.push('Category name is required.');

  if (errors.length > 0) {
    const categories = await Category.findAll();
    return res.status(400).render('admin/categories', { pageTitle: 'Manage Categories', activeTab: 'categories', categories, errors });
  }

  await Category.create({ name: name.trim(), slug: slugify(name), description });
  res.redirect('/admin/categories');
};

exports.updateCategory = async (req, res) => {
  const category = await Category.findById(parseInt(req.params.id, 10));
  if (!category) return res.status(404).render('404', { pageTitle: 'Category Not Found' });

  const { name, description } = req.body;
  await Category.update(category.id, { name, slug: category.slug, description });
  res.redirect('/admin/categories');
};

exports.deleteCategory = async (req, res) => {
  await Category.remove(parseInt(req.params.id, 10));
  res.redirect('/admin/categories');
};

// ---- Orders ----

exports.listOrders = async (req, res) => {
  const orders = await Order.findAll({});
  res.render('admin/orders', { pageTitle: 'Manage Orders', activeTab: 'orders', orders });
};

exports.showOrderDetail = async (req, res) => {
  const order = await Order.findById(parseInt(req.params.id, 10));
  if (!order) return res.status(404).render('404', { pageTitle: 'Order Not Found' });
  const items = await Order.getItems(order.id);
  res.render('admin/order-detail', { pageTitle: `Order #${order.id}`, activeTab: 'orders', order, items });
};

exports.updateOrderStatus = async (req, res) => {
  await Order.updateStatus(parseInt(req.params.id, 10), req.body.status);
  res.redirect(`/admin/orders/${req.params.id}`);
};

// ---- Users ----

exports.listUsers = async (req, res) => {
  const users = await User.findAll();
  res.render('admin/users', { pageTitle: 'Manage Users', activeTab: 'users', users });
};
