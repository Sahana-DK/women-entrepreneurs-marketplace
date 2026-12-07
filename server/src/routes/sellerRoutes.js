import express from 'express';
import {
  getAllSellers,
  getSellerById,
  getAdminSellers,
  verifySellerStatus
} from '../controllers/sellerController.js';
import { verifyToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Admin-only seller management routes (must come before /:id)
router.get('/admin/all', verifyToken, requireRole('admin'), getAdminSellers);
router.patch('/admin/:id/verify', verifyToken, requireRole('admin'), verifySellerStatus);

// Public storefront routes
router.get('/', getAllSellers);
router.get('/:id', getSellerById);

export default router;
