import express from 'express';
import { generateProductDescription } from '../controllers/aiController.js';
import { verifyToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected: Sellers and Admins can generate AI product copy
router.post('/generate-description', verifyToken, requireRole('seller', 'admin'), generateProductDescription);

export default router;

