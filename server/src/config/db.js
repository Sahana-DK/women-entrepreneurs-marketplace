import mongoose from 'mongoose';
import { users as defaultUsers } from '../data/userData.js';
import { products as defaultProducts } from '../data/sampleData.js';
import { orders as defaultOrders } from '../data/orders.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

let mongoConnected = false;

export const isMongoConnected = () => mongoConnected || mongoose.connection.readyState === 1;

mongoose.connection.on('connected', () => {
  mongoConnected = true;
});

mongoose.connection.on('disconnected', () => {
  mongoConnected = false;
});

mongoose.connection.on('error', () => {
  mongoConnected = false;
});

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shecommerce';
  const isLocalUri = uri.includes('127.0.0.1') || uri.includes('localhost');

  try {
    // Allow sufficient timeout for remote MongoDB Atlas cold starts; keep local fallback fast
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: isLocalUri ? 2500 : 10000
    });

    mongoConnected = true;
    console.log(`🍃 Connected to MongoDB database successfully: ${mongoose.connection.host}/${mongoose.connection.name}`);

    // Seed initial collections if empty
    await seedInitialData();

    return true;
  } catch (error) {
    mongoConnected = false;
    console.log(`ℹ️ Notice: MongoDB not connected (${error.message}).`);
    console.log(`🛡️ Demonstration Fallback: Resilient in-memory persistence is active.`);
    return false;
  }
};

async function seedInitialData() {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      await User.insertMany(defaultUsers);
      console.log(`🌱 Seeded ${defaultUsers.length} default users into MongoDB.`);
    }

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      await Product.insertMany(defaultProducts);
      console.log(`🌱 Seeded ${defaultProducts.length} default products into MongoDB.`);
    }

    const orderCount = await Order.countDocuments();
    if (orderCount === 0) {
      await Order.insertMany(defaultOrders);
      console.log(`🌱 Seeded ${defaultOrders.length} default orders into MongoDB.`);
    }
  } catch (seedErr) {
    console.warn('MongoDB seeding note:', seedErr.message);
  }
}
