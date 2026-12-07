import express from 'express';
import {
  placeOrder,
  getMyOrders,
  getSellerOrders,
  getAllOrdersAdmin,
  getOrderById,
  updateOrderStatus
} from '../controllers/orderController.js';
import { verifyToken, optionalAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /api/orders/place - Place a new order (guest or authenticated)
router.post('/place', optionalAuth, placeOrder);

// GET /api/orders/my - Authenticated buyer's own order history
router.get('/my', verifyToken, getMyOrders);

// GET /api/orders/seller - Authenticated seller's received orders
router.get('/seller', verifyToken, requireRole('seller', 'admin'), getSellerOrders);

// GET /api/orders/admin - Platform-wide order list for Admin only
router.get('/admin', verifyToken, requireRole('admin'), getAllOrdersAdmin);

// GET /api/orders/:id - Get specific order by ID (strictly verified for owner, matching seller, or admin)
router.get('/:id', verifyToken, getOrderById);

// PATCH /api/orders/:id/status - Update order fulfillment status (Seller of item or Admin)
router.patch('/:id/status', verifyToken, requireRole('seller', 'admin'), updateOrderStatus);

export default router;
