const Address = require('../models/Address');
const Order = require('../models/Order');
const { getCart, calculateTotals } = require('./cartController');

// Luhn checksum — catches typos, doesn't verify the card is real. Demo checkout, charges nothing.
function isValidCardNumber(cardNumber) {
  const digits = (cardNumber || '').replace(/\s+/g, '');
  if (!/^\d{13,19}$/.test(digits)) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

exports.showCheckout = async (req, res) => {
  const cart = getCart(req);
  if (cart.length === 0) {
    return res.redirect('/cart');
  }

  const addresses = await Address.findByUser(req.session.user.id);
  res.render('checkout', {
    pageTitle: 'Checkout',
    cart,
    addresses,
    ...calculateTotals(cart),
    errors: [],
    oldInput: {},
  });
};

exports.placeOrder = async (req, res) => {
  const cart = getCart(req);
  if (cart.length === 0) {
    return res.redirect('/cart');
  }

  const {
    addressOption, fullName, addressLine1, addressLine2, city, state, postalCode, country, phone, saveAddress,
    cardName, cardNumber, cardExpiry, cardCvc,
  } = req.body;

  const errors = [];
  let shipping;

  if (addressOption && addressOption !== 'new') {
    const address = await Address.findById(parseInt(addressOption, 10));
    if (!address || address.user_id !== req.session.user.id) {
      errors.push('Please choose a valid shipping address.');
    } else {
      shipping = {
        fullName: address.full_name,
        addressLine1: address.address_line1,
        addressLine2: address.address_line2,
        city: address.city,
        state: address.state,
        postalCode: address.postal_code,
        country: address.country,
      };
    }
  } else {
    if (!fullName || !addressLine1 || !city || !state || !postalCode || !country) {
      errors.push('Please complete all required shipping fields.');
    }
    shipping = { fullName, addressLine1, addressLine2, city, state, postalCode, country };
  }

  if (!cardName || !cardName.trim()) errors.push('Please enter the name on the card.');
  if (!isValidCardNumber(cardNumber)) errors.push('Please enter a valid card number.');
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test((cardExpiry || '').trim())) errors.push('Please enter a valid expiry date (MM/YY).');
  if (!/^\d{3,4}$/.test((cardCvc || '').trim())) errors.push('Please enter a valid CVC.');

  if (errors.length > 0) {
    const addresses = await Address.findByUser(req.session.user.id);
    return res.status(400).render('checkout', {
      pageTitle: 'Checkout', cart, addresses, ...calculateTotals(cart), errors, oldInput: req.body,
    });
  }

  if (addressOption === 'new' && saveAddress) {
    await Address.create(req.session.user.id, {
      fullName, addressLine1, addressLine2, city, state, postalCode, country, phone,
    });
  }

  const totals = calculateTotals(cart);
  const order = await Order.createWithItems({
    userId: req.session.user.id,
    items: cart.map((item) => ({
      productId: item.productId,
      productName: item.name,
      unitPrice: item.price,
      quantity: item.quantity,
    })),
    subtotal: totals.subtotal,
    shippingCost: totals.shipping,
    total: totals.total,
    shipping,
  });

  req.session.cart = [];
  res.redirect(`/checkout/success/${order.id}`);
};

exports.showSuccess = async (req, res) => {
  const order = await Order.findById(parseInt(req.params.id, 10));
  if (!order || order.user_id !== req.session.user.id) {
    return res.status(404).render('404', { pageTitle: 'Order Not Found' });
  }

  const items = await Order.getItems(order.id);
  res.render('checkout-success', { pageTitle: 'Order Confirmed', order, items });
};
