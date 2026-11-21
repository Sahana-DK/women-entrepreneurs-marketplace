import express from 'express';
import { getAllSellers, getSellerById } from '../controllers/sellerController.js';

const router = express.Router();

router.get('/', getAllSellers);
router.get('/:id', getSellerById);

export default router;

