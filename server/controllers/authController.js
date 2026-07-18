const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const User = require('../models/User');

exports.showRegister = (req, res) => {
  res.render('register', { pageTitle: 'Create Account', errors: [], fieldErrors: {}, oldInput: {} });
};

exports.register = async (req, res) => {
  const result = validationResult(req);
  const fieldErrors = {};
  result.array().forEach((e) => {
    if (!fieldErrors[e.path]) fieldErrors[e.path] = e.msg;
  });
  const errors = result.array().map((e) => e.msg);
  const { fullName, email } = req.body;

  if (errors.length === 0) {
    const existing = await User.findByEmail(email.toLowerCase().trim());
    if (existing) {
      errors.push('An account with that email already exists.');
      fieldErrors.email = 'An account with that email already exists.';
    }
  }

  if (errors.length > 0) {
    return res.status(400).render('register', {
      pageTitle: 'Create Account',
      errors,
      fieldErrors,
      oldInput: { fullName, email },
    });
  }

  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = await User.create({
    fullName: fullName.trim(),
    email: email.toLowerCase().trim(),
    passwordHash,
  });

  req.session.user = { id: user.id, fullName: user.full_name, email: user.email, role: user.role };
  res.redirect('/');
};

exports.showLogin = (req, res) => {
  res.render('login', { pageTitle: 'Sign In', errors: [], oldInput: {} });
};

exports.login = async (req, res) => {
  const result = validationResult(req);
  const { email, password } = req.body;
  // Same message either way — telling them apart lets an attacker probe which emails exist.
  const genericError = 'Incorrect email or password.';

  if (!result.isEmpty()) {
    return res.status(400).render('login', { pageTitle: 'Sign In', errors: [genericError], oldInput: { email } });
  }

  const user = await User.findByEmail(email.toLowerCase().trim());
  const passwordMatches = user ? await bcrypt.compare(password, user.password_hash) : false;

  if (!user || !passwordMatches) {
    return res.status(400).render('login', { pageTitle: 'Sign In', errors: [genericError], oldInput: { email } });
  }

  req.session.user = { id: user.id, fullName: user.full_name, email: user.email, role: user.role };
  res.redirect(user.role === 'admin' ? '/admin' : '/');
};

exports.logout = (req, res) => {
  req.session.destroy(() => res.redirect('/'));
};
