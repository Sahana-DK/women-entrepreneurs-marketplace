import { entrepreneursSpotlight, products } from '../data/sampleData.js';
import { users, upsertMemoryUser } from '../data/userData.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { isMongoConnected } from '../config/db.js';

const sanitizeSeller = (u) => {
  const obj = u.toObject ? u.toObject() : { ...u };
  return {
    id: obj.id,
    name: obj.name,
    email: obj.email,
    role: obj.role,
    businessName: obj.businessName || `${obj.name}'s Studio`,
    craftCategory: obj.craftCategory || 'Handcrafted Goods',
    location: obj.location || 'Artisan Studio',
    avatar: obj.avatar,
    isVerified: Boolean(obj.isVerified),
    createdAt: obj.createdAt
  };
};

// Get all registered sellers (Admin only)
export const getAdminSellers = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const mongoSellers = await User.find({ role: 'seller' }).sort({ createdAt: -1 });
      return res.status(200).json({
        success: true,
        count: mongoSellers.length,
        data: mongoSellers.map(sanitizeSeller)
      });
    }

    const memSellers = users.filter(u => u.role === 'seller').map(sanitizeSeller);
    return res.status(200).json({
      success: true,
      count: memSellers.length,
      data: memSellers
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch sellers: ' + err.message
    });
  }
};

// Approve or revoke seller verification (Admin only)
export const verifySellerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const nextVerified = typeof req.body?.isVerified === 'boolean' ? req.body.isVerified : true;

    let updated = null;
    if (isMongoConnected()) {
      const mongoSeller = await User.findOneAndUpdate(
        { id, role: 'seller' },
        { isVerified: nextVerified },
        { new: true }
      );
      if (mongoSeller) {
        updated = upsertMemoryUser(mongoSeller);
      }
    } else {
      const memSeller = users.find(u => u.id === id && u.role === 'seller');
      if (memSeller) {
        memSeller.isVerified = nextVerified;
        updated = memSeller;
      }
    }

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Seller with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: nextVerified
        ? `${updated.businessName || updated.name} is now verified.`
        : `Verification revoked for ${updated.businessName || updated.name}.`,
      data: sanitizeSeller(updated)
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update seller verification: ' + err.message
    });
  }
};

// Get all sellers
export const getAllSellers = (req, res) => {
  res.status(200).json({
    success: true,
    count: entrepreneursSpotlight.length,
    data: entrepreneursSpotlight
  });
};

// Get single seller storefront by ID (e.g. 'ent-1' or 'usr-seller-1')
export const getSellerById = async (req, res) => {
  const { id } = req.params;

  // Search in spotlight data
  let seller = entrepreneursSpotlight.find(e => e.id === id);

  // If not found in spotlight, search in MongoDB / memory user store (for registered sellers)
  if (!seller) {
    let user = null;
    if (isMongoConnected()) {
      try {
        user = await User.findOne({ id, role: 'seller' });
      } catch {
        // Fallback
      }
    }
    if (!user) {
      user = users.find(u => u.id === id && u.role === 'seller');
    }

    if (user) {
      seller = {
        id: user.id,
        name: user.name,
        businessName: user.businessName || `${user.name}'s Studio`,
        location: user.location || 'Artisan Studio',
        craft: user.craftCategory || 'Handcrafted Goods',
        story: user.bio || `${user.name} is an independent woman entrepreneur crafting ethical creations in small batches.`,
        avatar: user.avatar,
        coverImage: 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=800',
        badge: user.isVerified ? 'Verified Artisan' : 'Artisan Maker',
        isVerified: user.isVerified || false
      };
    }
  }

  // Fallback to Meera Patel if id matches demo seller
  if (!seller && (id === 'meera' || id === 'usr-seller-1')) {
    seller = entrepreneursSpotlight[0];
  }

  if (!seller) {
    return res.status(404).json({
      success: false,
      message: `Storefront for seller ID '${id}' not found.`
    });
  }

  let sellerProducts = [];
  if (isMongoConnected()) {
    try {
      const orClauses = [{ 'artisan.id': seller.id }, { sellerId: seller.id }];
      if (seller.name) {
        orClauses.push({ 'artisan.name': new RegExp(`^${seller.name}$`, 'i') });
      }
      sellerProducts = await Product.find({ $or: orClauses });
    } catch {
      sellerProducts = [];
    }
  }

  if (sellerProducts.length === 0) {
    sellerProducts = products.filter(p =>
      p.artisan?.id === seller.id ||
      p.sellerId === seller.id ||
      (seller.name && p.artisan?.name?.toLowerCase() === seller.name.toLowerCase())
    );
  }

  return res.status(200).json({
    success: true,
    data: {
      ...seller,
      productsCount: sellerProducts.length,
      products: sellerProducts
    }
  });
};
