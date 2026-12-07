import express from 'express';
import {
  register,
  login,
  getMe,
  updateCart,
  updateWishlist,
  updateAddresses
} from '../controllers/authController.js';
import { verifyToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public auth endpoints
router.post('/register', register);
router.post('/login', login);

// Protected: Get & update current authenticated user's private profile and preferences
router.get('/me', verifyToken, getMe);
router.put('/cart', verifyToken, updateCart);
router.put('/wishlist', verifyToken, updateWishlist);
router.put('/addresses', verifyToken, updateAddresses);

// Protected: Seller-only zone (Sellers and Admins allowed)
router.get('/seller-zone', verifyToken, requireRole('seller', 'admin'), (req, res) => {
  res.status(200).json({
    success: true,
    message: `Access granted to Seller Portal. Welcome entrepreneur ${req.user.name} (${req.user.businessName || 'Artisan'})!`,
    user: req.user
  });
});

// Protected: Admin-only zone
router.get('/admin-zone', verifyToken, requireRole('admin'), (req, res) => {
  res.status(200).json({
    success: true,
    message: `Access granted to Platform Administration Portal. Welcome Admin ${req.user.name}!`,
    user: req.user
  });
});

export default router;
