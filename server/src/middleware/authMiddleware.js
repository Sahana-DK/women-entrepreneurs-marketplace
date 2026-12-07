import jwt from 'jsonwebtoken';
import { findUserById, upsertMemoryUser } from '../data/userData.js';
import { User } from '../models/User.js';
import { isMongoConnected } from '../config/db.js';

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'shecommerce_jwt_secret_key_empower_women_2026';

/**
 * Resolve a user from MongoDB (primary when connected) or in-memory store.
 * Ensures newly registered accounts persist across server restarts in production.
 */
export const resolveUserById = async (id) => {
  if (!id) return null;

  if (isMongoConnected()) {
    try {
      const mongoUser = await User.findOne({ id });
      if (mongoUser) {
        return upsertMemoryUser(mongoUser);
      }
    } catch {
      // Fall back to memory store if query fails transiently
    }
  }

  return findUserById(id);
};

const toSafeReqUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  businessName: user.businessName,
  craftCategory: user.craftCategory,
  isVerified: user.isVerified
});

export const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. No Bearer token provided.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await resolveUserById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session: User account no longer exists.'
      });
    }

    req.user = toSafeReqUser(user);
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: err.name === 'TokenExpiredError'
        ? 'Session expired. Please log in again.'
        : 'Invalid or malformed authentication token.'
    });
  }
};

export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await resolveUserById(decoded.id);
      if (user) {
        req.user = toSafeReqUser(user);
      }
    } catch {
      // Ignore invalid/expired token for optional guest endpoints
    }
  }
  next();
};

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required before role check.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This action requires one of the following roles: [${allowedRoles.join(', ')}]. Current role: '${req.user.role}'`
      });
    }

    next();
  };
};
