import express from 'express';
import jwt from 'jsonwebtoken';
import {
  placeOrder,
  getMyOrders,
  getSellerOrders,
  getAllOrdersAdmin,
  getOrderById,
  updateOrderStatus
} from '../controllers/orderController.js';
import { verifyToken, requireRole } from '../middleware/authMiddleware.js';
import { findUserById } from '../data/userData.js';

const router = express.Router();

// Optional Auth middleware for placing order: attaches user if token exists, but doesn't reject guest
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const secret = process.env.JWT_SECRET || 'shecommerce_jwt_secret_key_empower_women_2026';
      const decoded = jwt.verify(token, secret);
      const user = findUserById(decoded.id);
      if (user) {
        req.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          businessName: user.businessName
        };
      }
    } catch {
      // Ignore token decode error for guest checkout
    }
  }
  next();
};

// POST /api/orders/place - Place a new order (guest or authenticated)
router.post('/place', optionalAuth, placeOrder);

// GET /api/orders/my - Buyer's order history
router.get('/my', verifyToken, getMyOrders);

// GET /api/orders/seller - Seller's received orders
router.get('/seller', verifyToken, requireRole('seller', 'admin'), getSellerOrders);

// GET /api/orders/admin - Platform-wide order list for Admin
router.get('/admin', verifyToken, requireRole('admin'), getAllOrdersAdmin);

// GET /api/orders/:id - Get specific order by ID
router.get('/:id', optionalAuth, getOrderById);

// PATCH /api/orders/:id/status - Update order fulfillment status (Seller or Admin)
router.patch('/:id/status', verifyToken, requireRole('seller', 'admin'), updateOrderStatus);

export default router;

