import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import fs from 'fs';

// Routes
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import productRoutes from './routes/product.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/order.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import aiRoutes from './routes/ai.routes.js';
import adminRoutes from './routes/admin.routes.js';
import reviewRoutes from './routes/review.routes.js';
import uploadRoutes from './routes/upload.routes.js';

// Models for seed
import Category from './models/Category.js';
import Product from './models/Product.js';

// Middleware
import { errorHandler } from './middleware/error.middleware.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// CORS Configuration Helper
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:3000',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200
};

// Socket.io Setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true
  }
});

// Configure middleware
app.use(helmet({
  crossOriginResourcePolicy: false // Allow loading images from local uploads
}));
app.use(cors(corsOptions));
app.use(express.json());

// Serve uploads
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

// Route Mounts
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/uploads', uploadRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'E-commerce API is healthy' });
});

// Global Error Handler
app.use(errorHandler);

// Socket.io connection logic
io.on('connection', (socket) => {
  console.log('Socket client connected:', socket.id);

  // Joining specific room (e.g. order tracking or user announcements)
  socket.on('joinOrderRoom', (orderId) => {
    socket.join(orderId);
    console.log(`Socket joined order room: ${orderId}`);
  });

  socket.on('disconnect', () => {
    console.log('Socket client disconnected:', socket.id);
  });
});

// Expose Socket.io instance to routes
app.set('io', io);

// Seed function to pre-populate database with cool products on startup if empty
const seedDatabase = async () => {
  try {
    const catCount = await Category.countDocuments();
    if (catCount === 0) {
      console.log('🌱 Seeding database categories and products...');

      const tech = await Category.create({
        name: 'Electronics',
        slug: 'electronics',
        description: 'Advanced laptops, smartphones, and accessories',
        image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=400&q=80'
      });

      const audio = await Category.create({
        name: 'Audio',
        slug: 'audio',
        description: 'Noise cancelling headphones, speakers, and earbuds',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80'
      });

      const home = await Category.create({
        name: 'Smart Home',
        slug: 'smart-home',
        description: 'Automate your living space with smart gadgets',
        image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=400&q=80'
      });

      await Product.create([
        {
          name: 'NovaBook Pro 16',
          description: 'High performance laptop powered by AI processors, 32GB RAM, 1TB SSD, and an ultra-vibrant liquid retina display.',
          price: 1499,
          category: tech._id,
          images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80'],
          stock: 12,
          lowStockThreshold: 3,
          ratings: { average: 4.8, count: 24 },
          tags: ['laptop', 'notebook', 'developer', 'performance'],
          aiTags: ['premium', 'flagship', 'high-end', 'creators']
        },
        {
          name: 'AcousticMax Wireless Headset',
          description: 'Active Noise Cancelling over-ear headphones with premium memory foam cushions and up to 40 hours of rich acoustic playback.',
          price: 299,
          category: audio._id,
          images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'],
          stock: 4, // triggers low stock warning easily!
          lowStockThreshold: 5,
          ratings: { average: 4.7, count: 45 },
          tags: ['headphones', 'anc', 'audio', 'wireless'],
          aiTags: ['music', 'travel', 'premium', 'comfort']
        },
        {
          name: 'Nova Hub Smart Display',
          description: 'Voice-controlled display hub with built-in voice assistants, smart camera, and full automation integrations.',
          price: 129,
          category: home._id,
          images: ['https://images.unsplash.com/photo-1545259740-2543d09f56b3?auto=format&fit=crop&w=800&q=80'],
          stock: 25,
          lowStockThreshold: 4,
          ratings: { average: 4.5, count: 18 },
          tags: ['smarthome', 'hub', 'voice', 'assistant'],
          aiTags: ['home', 'gadgets', 'convenience']
        },
        {
          name: 'QuantumX Gaming Mouse',
          description: 'Ultralight gaming mouse featuring a 26K DPI optical sensor, customizable RGB lights, and hyper-responsive click speed.',
          price: 79,
          category: tech._id,
          images: ['https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=800&q=80'],
          stock: 30,
          lowStockThreshold: 5,
          ratings: { average: 4.6, count: 8 },
          tags: ['gaming', 'mouse', 'rgb', 'accessory'],
          aiTags: ['gamers', 'fast-response', 'ergonomic']
        }
      ]);

      console.log('🌱 Database seeded successfully!');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

// Database Connection
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aicommerce';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB Database');
    await seedDatabase();
    server.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB database connection error:', err);
  });
