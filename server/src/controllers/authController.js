import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { findUserByEmail, createUser } from '../data/userData.js';
import { User } from '../models/User.js';
import { isMongoConnected } from '../config/db.js';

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
  return safeUser;
};

// Register a new customer or woman entrepreneur
export const register = async (req, res) => {
  const { name, email, password, role = 'customer', businessName, craftCategory } = req.body;

  if (!name || !email || !password) {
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

  // Prevent direct public registration as admin
  const sanitizedRole = (role === 'seller') ? 'seller' : 'customer';

  // Check if email already registered in Mongo or memory
  let existingUser = findUserByEmail(email);
  if (!existingUser && isMongoConnected()) {
    try {
      existingUser = await User.findOne({ email: email.toLowerCase() });
    } catch {
      // Fallback
    }
  }

  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'An account with this email address already exists.'
    });
  }

  // Create new user in memory
  const newUser = createUser({
    name,
    email,
    password,
    role: sanitizedRole,
    businessName,
    craftCategory
  });

  // Save in MongoDB if connected
  if (isMongoConnected()) {
    try {
      await User.create(newUser);
    } catch (mongoErr) {
      console.warn('MongoDB User create note:', mongoErr.message);
    }
  }

  const token = generateToken(newUser);

  res.status(201).json({
    success: true,
    message: sanitizedRole === 'seller' 
      ? 'Welcome to the SheCommerce community! Your entrepreneur application is registered.' 
      : 'Account created successfully! Welcome to SheCommerce.',
    token,
    user: sanitizeUser(newUser)
  });
};

// Log in existing user
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both email and password.'
    });
  }

  let user = findUserByEmail(email);
  if (!user && isMongoConnected()) {
    try {
      user = await User.findOne({ email: email.toLowerCase() });
    } catch {
      // Fallback
    }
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

  res.status(200).json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    token,
    user: sanitizeUser(user)
  });
};

// Retrieve currently authenticated user profile
export const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
};
