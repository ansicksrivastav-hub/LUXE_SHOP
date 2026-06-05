import Notification from '../models/Notification.js';

export const checkAndNotifyLowStock = async (product, io) => {
  if (product.stock <= product.lowStockThreshold) {
    try {
      const message = `Product "${product.name}" has reached low stock level. Remaining items: ${product.stock}`;
      
      // Save notification to DB for Admin
      const notif = await Notification.create({
        title: 'Low Stock Alert',
        message,
        type: 'stock'
      });

      // Emit real-time warning to all connected socket admins
      if (io) {
        io.emit('inventoryAlert', {
          productId: product._id,
          name: product.name,
          stock: product.stock,
          lowStockThreshold: product.lowStockThreshold,
          notification: notif
        });
      }

      console.log(`⚠️ INVENTORY ALERT: ${message}`);
    } catch (err) {
      console.error('Error saving low stock notification:', err);
    }
  }
};
