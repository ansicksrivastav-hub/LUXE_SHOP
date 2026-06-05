import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  getWishlist,
  toggleWishlist,
  addAddress,
  removeAddress
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);
router.get('/wishlist', getWishlist);
router.post('/wishlist', toggleWishlist);
router.post('/addresses', addAddress);
router.delete('/addresses/:addressId', removeAddress);

export default router;
