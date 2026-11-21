import express from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { verifyToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public auth endpoints
router.post('/register', register);
router.post('/login', login);

// Protected: Get current user profile
router.get('/me', verifyToken, getMe);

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
