import {
  createOrder as createMemoryOrder,
  findOrdersByUser as findMemoryOrdersByUser,
  findOrdersBySeller as findMemoryOrdersBySeller,
  findOrderById as findMemoryOrderById,
  updateOrderStatusInDb as updateMemoryOrderStatus,
  getAllOrders as getMemoryAllOrders
} from '../data/orders.js';
import { Order } from '../models/Order.js';
import { isMongoConnected } from '../config/db.js';

const matchesSellerOrder = (order, user) => {
  if (!order?.items || !user) return false;
  return order.items.some(
    item =>
      item.artisan?.id === user.id ||
      (user.id === 'usr-seller-1' && item.artisan?.name === 'Meera Patel') ||
      (user.name && item.artisan?.name?.toLowerCase() === user.name.toLowerCase())
  );
};

/**
 * Place a new order
 * POST /api/orders/place
 */
export const placeOrder = async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      customerName,
      customerEmail,
      paymentMethod,
      paymentOutcome,
      total
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item.'
      });
    }

    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city) {
      return res.status(400).json({
        success: false,
        message: 'Complete shipping address (street, city) is required.'
      });
    }

    // Handle payment states: never save an order if payment failed or was cancelled
    const normalizedMethod = paymentMethod || 'Cash on Delivery';
    const isCod = normalizedMethod.toLowerCase().includes('delivery') || normalizedMethod.toLowerCase().includes('cod');

    if (paymentOutcome === 'failed') {
      return res.status(402).json({
        success: false,
        paymentStatus: 'Failed',
        message: 'Payment failed in test mode. Your order was not placed and no charge was made.'
      });
    }

    if (paymentOutcome === 'cancelled') {
      return res.status(400).json({
        success: false,
        paymentStatus: 'Cancelled',
        message: 'Payment was cancelled before completion. Your order was not placed.'
      });
    }

    const paymentStatus = isCod
      ? 'Pending'
      : paymentOutcome === 'pending'
      ? 'Pending'
      : 'Paid';

    // Authenticated user ID strictly comes from verified JWT token, never untrusted body
    const userId = req.user ? req.user.id : 'guest-user';
    const email = req.user ? req.user.email : (customerEmail || 'guest@example.com');
    const name = req.user ? (customerName || req.user.name) : (customerName || 'Valued Patron');

    const itemsSubtotal = items.reduce(
      (sum, item) => sum + (Number(item.price) * (Number(item.quantity) || 1)),
      0
    );
    const shippingCost = itemsSubtotal > 75 ? 0 : 9.99;
    const calculatedTotal = total ? Number(total) : (itemsSubtotal + shippingCost);

    const orderData = {
      id: `ord-${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 90)}`,
      userId,
      customerName: name,
      customerEmail: email,
      shippingAddress,
      items,
      total: Number(calculatedTotal.toFixed(2)),
      status: 'Processing',
      paymentMethod: normalizedMethod,
      paymentStatus,
      trackingNumber: `WB-IN-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Date().toISOString()
    };

    let savedOrder = null;

    if (isMongoConnected()) {
      const mongoOrder = await Order.create(orderData);
      savedOrder = mongoOrder.toObject();
    }

    // Keep memory store synchronized
    const memOrder = createMemoryOrder(orderData);
    if (!savedOrder) savedOrder = memOrder;

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully! Thank you for empowering women artisans.',
      storage: isMongoConnected() ? 'MongoDB' : 'In-Memory Resilient',
      data: savedOrder
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to place order: ' + error.message
    });
  }
};

/**
 * Get orders strictly for currently logged-in user
 * GET /api/orders/my
 */
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    if (isMongoConnected()) {
      const mongoOrders = await Order.find({ userId }).sort({ createdAt: -1 });
      return res.status(200).json({
        success: true,
        count: mongoOrders.length,
        data: mongoOrders
      });
    }

    const userOrders = findMemoryOrdersByUser(userId);
    return res.status(200).json({
      success: true,
      count: userOrders.length,
      data: userOrders
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your orders: ' + error.message
    });
  }
};

/**
 * Get orders for a seller (containing only their products)
 * GET /api/orders/seller
 */
export const getSellerOrders = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const sellerName = req.user.name;

    if (isMongoConnected()) {
      const orClauses = [{ 'items.artisan.id': sellerId }];
      if (sellerId === 'usr-seller-1') {
        orClauses.push({ 'items.artisan.name': 'Meera Patel' });
      } else if (sellerName) {
        orClauses.push({ 'items.artisan.name': sellerName });
      }

      const mongoOrders = await Order.find({ $or: orClauses }).sort({ createdAt: -1 });
      return res.status(200).json({
        success: true,
        count: mongoOrders.length,
        data: mongoOrders
      });
    }

    const sellerOrders = findMemoryOrdersBySeller(sellerId, sellerName);
    return res.status(200).json({
      success: true,
      count: sellerOrders.length,
      data: sellerOrders
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve seller orders: ' + error.message
    });
  }
};

/**
 * Get all platform orders (Admin only)
 * GET /api/orders/admin
 */
export const getAllOrdersAdmin = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const mongoOrders = await Order.find().sort({ createdAt: -1 });
      return res.status(200).json({
        success: true,
        count: mongoOrders.length,
        data: mongoOrders
      });
    }

    const all = getMemoryAllOrders();
    return res.status(200).json({
      success: true,
      count: all.length,
      data: all
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve platform orders: ' + error.message
    });
  }
};

/**
 * Get order by ID (Owner, matching Seller, or Admin only)
 * GET /api/orders/:id
 */
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    let order = null;

    if (isMongoConnected()) {
      order = await Order.findOne({ id });
    }
    if (!order) {
      order = findMemoryOrderById(id);
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order #${id} not found.`
      });
    }

    const isOwner = order.userId === req.user.id;
    const isAdmin = req.user.role === 'admin';
    const isSellerOfOrder = req.user.role === 'seller' && matchesSellerOrder(order, req.user);

    if (!isOwner && !isAdmin && !isSellerOfOrder) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not have permission to view this order.'
      });
    }

    return res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error fetching order details: ' + error.message
    });
  }
};

/**
 * Update order status (Admin or Seller of products in the order)
 * PATCH /api/orders/:id/status
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    let order = null;
    if (isMongoConnected()) {
      order = await Order.findOne({ id });
    }
    if (!order) {
      order = findMemoryOrderById(id);
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order #${id} not found.`
      });
    }

    if (req.user.role !== 'admin' && !matchesSellerOrder(order, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You can only update fulfillment status for orders containing your creations.'
      });
    }

    let updatedOrder = null;
    if (isMongoConnected()) {
      updatedOrder = await Order.findOneAndUpdate(
        { id },
        { status, updatedAt: new Date() },
        { new: true }
      );
    }

    const memUpdated = updateMemoryOrderStatus(id, status);

    return res.status(200).json({
      success: true,
      message: `Order #${id} status updated to '${status}'.`,
      data: updatedOrder || memUpdated || { ...order, status }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update order status: ' + error.message
    });
  }
};
