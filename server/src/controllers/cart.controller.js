import User from '../models/User.js';

export const getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('cart.product');
    res.status(200).json({ success: true, cart: user.cart });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;
  try {
    const user = await User.findById(req.user.id);
    const cartItemIndex = user.cart.findIndex(item => item.product.toString() === productId);

    if (cartItemIndex > -1) {
      user.cart[cartItemIndex].quantity += Number(quantity);
    } else {
      user.cart.push({ product: productId, quantity: Number(quantity) });
    }

    await user.save();
    const populatedUser = await User.findById(req.user.id).populate('cart.product');
    res.status(200).json({ success: true, cart: populatedUser.cart });
  } catch (error) {
    next(error);
  }
};

export const updateCartItemQuantity = async (req, res, next) => {
  const { productId, quantity } = req.body;
  try {
    if (quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }
    const user = await User.findById(req.user.id);
    const cartItemIndex = user.cart.findIndex(item => item.product.toString() === productId);

    if (cartItemIndex > -1) {
      user.cart[cartItemIndex].quantity = Number(quantity);
      await user.save();
    }

    const populatedUser = await User.findById(req.user.id).populate('cart.product');
    res.status(200).json({ success: true, cart: populatedUser.cart });
  } catch (error) {
    next(error);
  }
};

export const removeFromCart = async (req, res, next) => {
  const { productId } = req.params;
  try {
    const user = await User.findById(req.user.id);
    user.cart = user.cart.filter(item => item.product.toString() !== productId);
    await user.save();

    const populatedUser = await User.findById(req.user.id).populate('cart.product');
    res.status(200).json({ success: true, cart: populatedUser.cart });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.cart = [];
    await user.save();
    res.status(200).json({ success: true, cart: [] });
  } catch (error) {
    next(error);
  }
};
