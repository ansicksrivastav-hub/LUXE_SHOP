import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null means broadcast / admin only
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'order', 'stock', 'system'], default: 'info' },
  read: { type: Boolean, default: false }
}, {
  timestamps: true
});

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
