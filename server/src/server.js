import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { categories, entrepreneursSpotlight } from './data/sampleData.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import sellerRoutes from './routes/sellerRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { connectDB, isMongoConnected } from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([
  ...configuredOrigins,
  'http://localhost:5173',
  'http://127.0.0.1:5173'
]);

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser clients (Postman/curl/health checks)
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/$/, '');
    if (
      allowedOrigins.has(normalized) ||
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy blocked origin: ${origin}`));
  },
  credentials: true
}));
app.use(express.json());

// Simple request logger for development
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString().slice(11, 19)}] ${req.method} ${req.originalUrl}`);
  next();
});

// Health check endpoint (reports database status)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'SheCommerce Backend API',
    version: '1.0.0',
    database: isMongoConnected() ? 'MongoDB (Connected)' : 'Resilient In-Memory Store (Active)',
    message: 'Backend is running smoothly and ready to empower women entrepreneurs!',
    timestamp: new Date().toISOString()
  });
});

// Authentication & User routes
app.use('/api/auth', authRoutes);

// Marketplace Products & Inventory routes
app.use('/api/products', productRoutes);

// AI Copywriting & Description Assistant routes
app.use('/api/ai', aiRoutes);

// Seller & Public Storefront routes
app.use('/api/sellers', sellerRoutes);

// Order & Checkout routes
app.use('/api/orders', orderRoutes);

// Get all product categories
app.get('/api/categories', (req, res) => {
  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories
  });
});

// Get featured women entrepreneurs spotlight
app.get('/api/spotlight', (req, res) => {
  res.status(200).json({
    success: true,
    count: entrepreneursSpotlight.length,
    data: entrepreneursSpotlight
  });
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' not found on SheCommerce server`
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Wait for database initialization before accepting requests (prevents cold-start race in production)
await connectDB();

app.listen(PORT, () => {
  console.log(`🌸 SheCommerce API is listening on http://localhost:${PORT}`);
  console.log(`👉 Health check: http://localhost:${PORT}/api/health`);
  console.log(`👉 Sample products: http://localhost:${PORT}/api/products`);
});
