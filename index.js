const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const auth = require('./routes/auth');
const product = require('./routes/product');
const cart = require('./routes/cart');
const order = require('./routes/order');
const errorHandler = require('./middlewares/errorMiddleware');
const headerRoutes = require('./routes/header');
const locationRoutes = require('./routes/location');
const wishlistRoutes = require('./routes/wishlist');
const categoryRoutes = require('./routes/category');
const adminRoutes = require('./routes/admin');
const sellerRoutes = require('./routes/seller');
const supportRoutes = require('./routes/support');
const authSystemRoutes = require('./routes/authSystem');
const profileRoutes = require('./routes/profile');
const addressRoutes = require('./routes/address');
const checkoutRoutes = require('./routes/checkout');
const paymentRoutes = require('./routes/payment');
const reviewRoutes = require('./routes/review');
const notificationRoutes = require('./routes/notification');
const inventoryRoutes = require('./routes/inventory');


// Load environment variables
dotenv.config();

const app = express();

// Global Middlewares
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Base Route Test
// Mount Routes
app.use('/api/v1/auth', auth);
app.use('/api/v1/products', product);
app.use('/api/v1/cart', cart);
app.use('/api/v1/orders', order);
app.use(errorHandler);
app.use('/api/v1/header', headerRoutes);
app.use('/api/v1/user/location', locationRoutes);
app.use('/api/v1/wishlist', wishlistRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/seller', sellerRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/auth-system', authSystemRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/addresses', addressRoutes);
app.use('/api/v1/checkout', checkoutRoutes);
app.use('/api/v1/payment', paymentRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/inventory', inventoryRoutes);


app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to E-Commerce Enterprise Backend API'
  });
});

// Database Connection & Server Setup
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecom_db';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('📦 MongoDB Connected Successfully...');
    app.listen(PORT, () => {
      console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Database Connection Error:', err.message);
    process.exit(1);
  });
