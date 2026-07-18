require('dotenv').config();
const path = require('path');
const express = require('express');
const morgan = require('morgan');
const session = require('express-session');

const sessionConfig = require('./config/session');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const Category = require('./models/Category');
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');
const productRoutes = require('./routes/product');
const cartRoutes = require('./routes/cart');
const checkoutRoutes = require('./routes/checkout');
const wishlistRoutes = require('./routes/wishlist');
const newsletterRoutes = require('./routes/newsletter');
const { getCart, countItems } = require('./controllers/cartController');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(session(sessionConfig));

// Makes the logged-in user, the category list, and the cart item count
// available in every view automatically, since the navbar needs all three.
app.use(async (req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.cartCount = countItems(getCart(req));
  try {
    res.locals.navCategories = await Category.findAll();
  } catch (err) {
    res.locals.navCategories = [];
  }
  next();
});

app.use('/', indexRoutes);
app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/', adminRoutes);
app.use('/', shopRoutes);
app.use('/', productRoutes);
app.use('/', cartRoutes);
app.use('/', checkoutRoutes);
app.use('/', wishlistRoutes);
app.use('/', newsletterRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Lunora is running at http://localhost:${PORT}`);
});
