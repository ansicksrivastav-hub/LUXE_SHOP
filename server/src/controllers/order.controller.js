import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { checkAndNotifyLowStock } from '../services/inventory.service.js';

export const createOrder = async (req, res, next) => {
  const { items, shippingAddress, paymentDetails, totals } = req.body;
  const io = req.app.get('io');
  try {
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    // Check and deduct stock for each product
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.name} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for product: ${item.name}. Remaining: ${product.stock}` });
      }
      product.stock -= item.quantity;
      await product.save();
      
      // Trigger low stock notifications if needed
      await checkAndNotifyLowStock(product, io);
    }

    const order = await Order.create({
      user: req.user.id,
      items,
      shippingAddress,
      paymentDetails,
      totals,
      timeline: [{ status: 'processing', description: 'Order has been placed and is being processed.' }]
    });

    // Clear cart upon successful order
    const user = await User.findById(req.user.id);
    user.cart = [];
    await user.save();
    
    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product', 'name price images');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Allow user to see their own orders or admins to see any order
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// Admin only: Update order status & add timeline entry
export const updateOrderStatus = async (req, res, next) => {
  const { status, description } = req.body;
  const io = req.app.get('io');
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status;
    order.timeline.push({
      status,
      description: description || `Order status updated to ${status}`
    });

    await order.save();
    
    // Trigger socket notifications to order tracking room
    if (io) {
      io.to(order._id.toString()).emit('orderStatusUpdated', order);
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// Admin only: Get all orders
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};
