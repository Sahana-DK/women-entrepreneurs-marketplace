import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import {
  findUserByEmail,
  createUser,
  upsertMemoryUser,
  updateMemoryUserState
} from '../data/userData.js';
import { User } from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { resolveUserById } from '../middleware/authMiddleware.js';

// Helper to generate signed JWT
const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'shecommerce_jwt_secret_key_empower_women_2026';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    secret,
    { expiresIn }
  );
};

// Helper to return user object without password hash
const sanitizeUser = (user) => {
  const userObj = user.toObject ? user.toObject() : { ...user };
  const { passwordHash, _id, __v, ...safeUser } = userObj;
  return {
    ...safeUser,
    wishlist: Array.isArray(safeUser.wishlist) ? safeUser.wishlist : [],
    cart: Array.isArray(safeUser.cart) ? safeUser.cart : [],
    shippingAddresses: Array.isArray(safeUser.shippingAddresses) ? safeUser.shippingAddresses : []
  };
};

// Register a new customer or woman entrepreneur
export const register = async (req, res) => {
  try {
    const { name, email, password, role = 'customer', businessName, craftCategory } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required fields.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    // Prevent direct public registration as admin
    const sanitizedRole = role === 'seller' ? 'seller' : 'customer';

    // Check MongoDB first when connected, then memory store
    let existingUser = null;
    if (isMongoConnected()) {
      existingUser = await User.findOne({ email: normalizedEmail });
    }
    if (!existingUser) {
      existingUser = findUserByEmail(normalizedEmail);
    }

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    // Create new user (hashes password with bcryptjs)
    const newUser = createUser({
      name,
      email: normalizedEmail,
      password,
      role: sanitizedRole,
      businessName,
      craftCategory
    });

    let persistedUser = newUser;

    // Persist in MongoDB if connected
    if (isMongoConnected()) {
      const mongoDoc = await User.create(newUser);
      persistedUser = upsertMemoryUser(mongoDoc);
    }

    const token = generateToken(persistedUser);

    return res.status(201).json({
      success: true,
      message: sanitizedRole === 'seller'
        ? 'Welcome to the SheCommerce community! Your entrepreneur application is registered.'
        : 'Account created successfully! Welcome to SheCommerce.',
      token,
      user: sanitizeUser(persistedUser)
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Failed to create account: ' + err.message
    });
  }
};

// Log in existing user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let user = null;

    // Check MongoDB first so persisted state (wishlist, cart, addresses) is always fresh
    if (isMongoConnected()) {
      const mongoUser = await User.findOne({ email: normalizedEmail });
      if (mongoUser) {
        user = upsertMemoryUser(mongoUser);
      }
    }

    if (!user) {
      user = findUserByEmail(normalizedEmail);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Login failed: ' + err.message
    });
  }
};

// Retrieve currently authenticated user profile (including cart, wishlist, shippingAddresses)
export const getMe = async (req, res) => {
  try {
    const user = await resolveUserById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.'
      });
    }
    return res.status(200).json({
      success: true,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile: ' + err.message
    });
  }
};

// Update logged-in user's shopping cart
export const updateCart = async (req, res) => {
  try {
    const { cart } = req.body;
    if (!Array.isArray(cart)) {
      return res.status(400).json({
        success: false,
        message: 'Cart must be an array.'
      });
    }

    const sanitizedCart = cart
      .filter(item => item && item.id && item.title)
      .map(item => ({
        id: String(item.id),
        title: String(item.title),
        price: Number(item.price) || 0,
        quantity: Math.max(1, parseInt(item.quantity, 10) || 1),
        images: Array.isArray(item.images) ? item.images : [],
        category: item.category ? String(item.category) : '',
        artisan: item.artisan ? {
          id: item.artisan.id ? String(item.artisan.id) : '',
          name: item.artisan.name ? String(item.artisan.name) : '',
          brand: item.artisan.brand ? String(item.artisan.brand) : '',
          businessName: item.artisan.businessName ? String(item.artisan.businessName) : ''
        } : undefined
      }));

    updateMemoryUserState(req.user.id, { cart: sanitizedCart });

    if (isMongoConnected()) {
      await User.findOneAndUpdate(
        { id: req.user.id },
        { cart: sanitizedCart },
        { new: true }
      );
    }

    return res.status(200).json({
      success: true,
      cart: sanitizedCart
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to save cart: ' + err.message
    });
  }
};

// Update logged-in user's wishlist
export const updateWishlist = async (req, res) => {
  try {
    const { wishlist } = req.body;
    if (!Array.isArray(wishlist)) {
      return res.status(400).json({
        success: false,
        message: 'Wishlist must be an array of product IDs.'
      });
    }

    const sanitizedWishlist = [...new Set(wishlist.map(id => String(id)))];
    updateMemoryUserState(req.user.id, { wishlist: sanitizedWishlist });

    if (isMongoConnected()) {
      await User.findOneAndUpdate(
        { id: req.user.id },
        { wishlist: sanitizedWishlist },
        { new: true }
      );
    }

    return res.status(200).json({
      success: true,
      wishlist: sanitizedWishlist
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to save wishlist: ' + err.message
    });
  }
};

// Update logged-in user's saved shipping addresses
export const updateAddresses = async (req, res) => {
  try {
    const { shippingAddresses } = req.body;
    if (!Array.isArray(shippingAddresses)) {
      return res.status(400).json({
        success: false,
        message: 'shippingAddresses must be an array.'
      });
    }

    const sanitizedAddresses = shippingAddresses
      .filter(addr => addr && addr.street && addr.city)
      .map((addr, index) => ({
        id: addr.id ? String(addr.id) : `addr-${Date.now()}-${index}`,
        label: addr.label ? String(addr.label) : 'Saved Address',
        name: addr.name ? String(addr.name) : req.user.name,
        email: addr.email ? String(addr.email) : req.user.email,
        street: String(addr.street),
        city: String(addr.city),
        state: addr.state ? String(addr.state) : '',
        postalCode: addr.postalCode ? String(addr.postalCode) : '',
        country: addr.country ? String(addr.country) : '',
        isDefault: Boolean(addr.isDefault)
      }));

    updateMemoryUserState(req.user.id, { shippingAddresses: sanitizedAddresses });

    if (isMongoConnected()) {
      await User.findOneAndUpdate(
        { id: req.user.id },
        { shippingAddresses: sanitizedAddresses },
        { new: true }
      );
    }

    return res.status(200).json({
      success: true,
      shippingAddresses: sanitizedAddresses
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to save shipping addresses: ' + err.message
    });
  }
};
