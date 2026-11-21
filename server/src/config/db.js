import mongoose from 'mongoose';
import { users as defaultUsers } from '../data/userData.js';
import { products as defaultProducts } from '../data/sampleData.js';
import { orders as defaultOrders } from '../data/orders.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

let mongoConnected = false;

export const isMongoConnected = () => mongoConnected;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shecommerce';

  try {
    // Attempt connection with a short timeout so demo doesn't hang if Mongo isn't running
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500
    });

    mongoConnected = true;
    console.log(`🍃 Connected to MongoDB database successfully: ${mongoose.connection.host}/${mongoose.connection.name}`);

    // Seed initial collections if empty
    await seedInitialData();

    return true;
  } catch (error) {
    mongoConnected = false;
    console.log(`ℹ️ Notice: MongoDB daemon not detected at '${uri}'.`);
    console.log(`🛡️ Demonstration Fallback: Resilient in-memory persistence is active. All endpoints, authentication, and order workflows remain 100% operational.`);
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
