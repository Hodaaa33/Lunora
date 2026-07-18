const Wishlist = require('../models/Wishlist');

exports.toggle = async (req, res) => {
  const userId = req.session.user.id;
  const productId = parseInt(req.body.productId, 10);

  const alreadySaved = await Wishlist.exists(userId, productId);
  if (alreadySaved) {
    await Wishlist.remove(userId, productId);
  } else {
    await Wishlist.add(userId, productId);
  }

  res.json({ added: !alreadySaved });
};
