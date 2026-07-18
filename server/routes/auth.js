const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireGuest } = require('../middleware/auth');

const registerValidation = [
  body('fullName').trim().isLength({ min: 2 }).withMessage('Please enter your full name.'),
  body('email').trim().isEmail().withMessage('Please enter a valid email address.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match.'),
];

const loginValidation = [
  body('email').trim().notEmpty().withMessage('Email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

router.get('/register', requireGuest, authController.showRegister);
router.post('/register', requireGuest, registerValidation, authController.register);
router.get('/login', requireGuest, authController.showLogin);
router.post('/login', requireGuest, loginValidation, authController.login);
router.post('/logout', authController.logout);

module.exports = router;
