const NewsletterSubscriber = require('../models/NewsletterSubscriber');

exports.subscribe = async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!isValid) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  const subscriber = await NewsletterSubscriber.subscribe(email);
  const message = subscriber
    ? "You're on the list — watch your inbox."
    : "You're already subscribed. Thank you!";

  res.json({ message });
};
