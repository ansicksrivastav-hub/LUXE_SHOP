import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const totalSalesPipeline = await Order.aggregate([
      { $match: { 'paymentDetails.status': 'paid' } },
      { $group: { _id: null, total: { $sum: '$totals.grandTotal' } } }
    ]);
    const totalSales = totalSalesPipeline.length > 0 ? totalSalesPipeline[0].total : 0;

    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });

    // Latest 5 orders
    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Products that are low in stock
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$stock', '$lowStockThreshold'] }
    }).limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalSales,
        totalOrders,
        totalProducts,
        totalUsers,
        recentOrders,
        lowStockProducts
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

export const toggleUserRole = async (req, res, next) => {
  const { id } = req.params;
  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.role = user.role === 'admin' ? 'user' : 'admin';
    await user.save();
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};
