import express from 'express';
import { getCart, addToCart, updateCartItemQuantity, removeFromCart, clearCart } from '../controllers/cart.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/add', addToCart);
router.put('/update', updateCartItemQuantity);
router.delete('/:productId', removeFromCart);
router.delete('/', clearCart);

export default router;
