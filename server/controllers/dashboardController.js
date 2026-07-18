const bcrypt = require('bcryptjs');
const Order = require('../models/Order');
const Address = require('../models/Address');
const User = require('../models/User');

exports.showOrders = async (req, res) => {
  const orders = await Order.findByUser(req.session.user.id);
  res.render('account/dashboard', { pageTitle: 'My Orders', activeTab: 'orders', orders });
};

exports.showOrderDetail = async (req, res) => {
  const order = await Order.findById(parseInt(req.params.id, 10));
  if (!order || order.user_id !== req.session.user.id) {
    return res.status(404).render('404', { pageTitle: 'Order Not Found' });
  }
  const items = await Order.getItems(order.id);
  res.render('account/order-detail', { pageTitle: `Order #${order.id}`, activeTab: 'orders', order, items });
};

exports.showAddresses = async (req, res) => {
  const addresses = await Address.findByUser(req.session.user.id);
  res.render('account/addresses', { pageTitle: 'My Addresses', activeTab: 'addresses', addresses, errors: [] });
};

exports.createAddress = async (req, res) => {
  const { label, fullName, addressLine1, addressLine2, city, state, postalCode, country, phone, isDefault } = req.body;
  const errors = [];
  if (!fullName || !addressLine1 || !city || !state || !postalCode || !country) {
    errors.push('Please complete all required address fields.');
  }

  if (errors.length > 0) {
    const addresses = await Address.findByUser(req.session.user.id);
    return res.status(400).render('account/addresses', { pageTitle: 'My Addresses', activeTab: 'addresses', addresses, errors });
  }

  const address = await Address.create(req.session.user.id, {
    label, fullName, addressLine1, addressLine2, city, state, postalCode, country, phone, isDefault: !!isDefault,
  });
  if (isDefault) {
    await Address.setDefault(req.session.user.id, address.id);
  }

  res.redirect('/dashboard/addresses');
};

exports.updateAddress = async (req, res) => {
  const address = await Address.findById(parseInt(req.params.id, 10));
  if (!address || address.user_id !== req.session.user.id) {
    return res.status(404).render('404', { pageTitle: 'Address Not Found' });
  }

  const { label, fullName, addressLine1, addressLine2, city, state, postalCode, country, phone, isDefault } = req.body;
  await Address.update(address.id, {
    label, fullName, addressLine1, addressLine2, city, state, postalCode, country, phone, isDefault: !!isDefault,
  });
  if (isDefault) {
    await Address.setDefault(req.session.user.id, address.id);
  }

  res.redirect('/dashboard/addresses');
};

exports.deleteAddress = async (req, res) => {
  const address = await Address.findById(parseInt(req.params.id, 10));
  if (address && address.user_id === req.session.user.id) {
    await Address.remove(address.id);
  }
  res.redirect('/dashboard/addresses');
};

exports.setDefaultAddress = async (req, res) => {
  const address = await Address.findById(parseInt(req.params.id, 10));
  if (address && address.user_id === req.session.user.id) {
    await Address.setDefault(req.session.user.id, address.id);
  }
  res.redirect('/dashboard/addresses');
};

exports.showProfile = async (req, res) => {
  const user = await User.findById(req.session.user.id);
  res.render('account/profile', { pageTitle: 'My Profile', activeTab: 'profile', user, errors: [], passwordErrors: [], success: null });
};

exports.updateProfile = async (req, res) => {
  const { fullName, phone } = req.body;
  const errors = [];
  if (!fullName || fullName.trim().length < 2) errors.push('Please enter your full name.');

  if (errors.length > 0) {
    const user = await User.findById(req.session.user.id);
    return res.status(400).render('account/profile', {
      pageTitle: 'My Profile', activeTab: 'profile', user, errors, passwordErrors: [], success: null,
    });
  }

  const updated = await User.updateProfile(req.session.user.id, { fullName: fullName.trim(), phone });
  req.session.user.fullName = updated.full_name;

  res.render('account/profile', {
    pageTitle: 'My Profile', activeTab: 'profile', user: updated, errors: [], passwordErrors: [], success: 'Profile updated.',
  });
};

exports.updatePassword = async (req, res) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;
  const passwordErrors = [];

  const fullUser = await User.findByEmail(req.session.user.email);
  const matches = fullUser ? await bcrypt.compare(currentPassword || '', fullUser.password_hash) : false;

  if (!matches) passwordErrors.push('Current password is incorrect.');
  if (!newPassword || newPassword.length < 8) passwordErrors.push('New password must be at least 8 characters.');
  if (newPassword !== confirmNewPassword) passwordErrors.push('New passwords do not match.');

  if (passwordErrors.length > 0) {
    const user = await User.findById(req.session.user.id);
    return res.status(400).render('account/profile', {
      pageTitle: 'My Profile', activeTab: 'profile', user, errors: [], passwordErrors, success: null,
    });
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await User.updatePassword(req.session.user.id, newHash);

  const user = await User.findById(req.session.user.id);
  res.render('account/profile', {
    pageTitle: 'My Profile', activeTab: 'profile', user, errors: [], passwordErrors: [], success: 'Password updated.',
  });
};
