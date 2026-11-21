import express from 'express';
import {
  getProducts,
  getProductById,
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { verifyToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Protected: Seller & Admin management routes
router.get('/seller/my-products', verifyToken, requireRole('seller', 'admin'), getMyProducts);
router.post('/', verifyToken, requireRole('seller', 'admin'), createProduct);
router.put('/:id', verifyToken, requireRole('seller', 'admin'), updateProduct);
router.delete('/:id', verifyToken, requireRole('seller', 'admin'), deleteProduct);

export default router;

