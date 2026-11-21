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

/**
 * Place a new order
 * POST /api/orders/place
 */
export const placeOrder = async (req, res) => {
  try {
    const { items, shippingAddress, customerName, customerEmail, paymentMethod, total } = req.body;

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

    const userId = req.user ? req.user.id : (req.body.userId || 'guest-user');
    const email = req.user ? req.user.email : (customerEmail || 'guest@example.com');
    const name = req.user ? req.user.name : (customerName || 'Valued Patron');

    const calculatedTotal = total || items.reduce((sum, item) => sum + (Number(item.price) * (Number(item.quantity) || 1)), 0);

    const orderData = {
      id: `ord-${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 90)}`,
      userId,
      customerName: name,
      customerEmail: email,
      shippingAddress,
      items,
      total: Number(calculatedTotal.toFixed(2)),
      status: 'Processing',
      paymentMethod: paymentMethod || 'Mock Card Auth / Direct Transfer',
      trackingNumber: `WB-IN-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Date().toISOString()
    };

    let savedOrder = null;

    if (isMongoConnected()) {
      try {
        const mongoOrder = await Order.create(orderData);
        savedOrder = mongoOrder.toObject();
      } catch (err) {
        console.warn('MongoDB insert fallback:', err.message);
      }
    }

    // Always keep memory store updated for resilient sync
    savedOrder = createMemoryOrder(orderData);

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
 * Get orders for currently logged-in buyer
 * GET /api/orders/my
 */
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user?.id;
    const email = req.user?.email || req.query.email;

    if (isMongoConnected()) {
      try {
        const mongoOrders = await Order.find({
          $or: [{ userId }, { customerEmail: email }]
        }).sort({ createdAt: -1 });

        return res.status(200).json({
          success: true,
          count: mongoOrders.length,
          data: mongoOrders
        });
      } catch {
        // Fallback to memory
      }
    }

    const userOrders = findMemoryOrdersByUser(userId, email);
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
 * Get orders for a seller (containing their products)
 * GET /api/orders/seller
 */
export const getSellerOrders = async (req, res) => {
  try {
    const sellerId = req.user?.id;
    const sellerName = req.user?.name;

    if (isMongoConnected()) {
      try {
        const mongoOrders = await Order.find({
          $or: [
            { 'items.artisan.id': sellerId },
            { 'items.artisan.name': sellerName }
          ]
        }).sort({ createdAt: -1 });

        if (mongoOrders.length > 0) {
          return res.status(200).json({
            success: true,
            count: mongoOrders.length,
            data: mongoOrders
          });
        }
      } catch {
        // Fallback to memory
      }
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
      try {
        const mongoOrders = await Order.find().sort({ createdAt: -1 });
        return res.status(200).json({
          success: true,
          count: mongoOrders.length,
          data: mongoOrders
        });
      } catch {
        // Fallback to memory
      }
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
 * Get order by ID
 * GET /api/orders/:id
 */
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected()) {
      try {
        const mongoOrder = await Order.findOne({ id });
        if (mongoOrder) {
          return res.status(200).json({
            success: true,
            data: mongoOrder
          });
        }
      } catch {
        // Fallback to memory
      }
    }

    const order = findMemoryOrderById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order #${id} not found.`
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

    let order = findMemoryOrderById(id);
    if (!order && isMongoConnected()) {
      order = await Order.findOne({ id });
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order #${id} not found.`
      });
    }

    // Role check: Admin can update any order. Seller can update orders containing their creations.
    if (req.user.role !== 'admin') {
      const isSellerOfOrder = order.items.some(
        item => item.artisan?.id === req.user.id || 
                (req.user.name && item.artisan?.name?.toLowerCase() === req.user.name.toLowerCase())
      );

      if (!isSellerOfOrder) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You can only update fulfillment status for orders containing your creations.'
        });
      }
    }

    if (isMongoConnected()) {
      try {
        await Order.findOneAndUpdate({ id }, { status, updatedAt: new Date() });
      } catch {
        // Fallback
      }
    }

    const updated = updateMemoryOrderStatus(id, status);

    return res.status(200).json({
      success: true,
      message: `Order #${id} status updated to '${status}'.`,
      data: updated || { ...order, status }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update order status: ' + error.message
    });
  }
};
