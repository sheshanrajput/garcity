const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const rbacRoutes = require('./routes/rbac.routes');
const approvalRoutes = require('./routes/approval.routes');
const adminDashboardRoutes = require('./routes/admin.dashboard.routes');
const adminUsersRoutes = require('./routes/admin.users.routes');
const taxonomyRoutes = require('./routes/taxonomy.routes');
const propertyRoutes = require('./routes/property.routes');
const marketplaceRoutes = require('./routes/marketplace.routes');
const buyerRoutes = require('./routes/buyer.routes');
const sellerRoutes = require('./routes/seller.routes');
const brokerRoutes = require('./routes/broker.routes');
const developerRoutes = require('./routes/developer.routes');
const legalRoutes = require('./routes/legal.routes');
const engagementRoutes = require('./routes/engagement.routes');
const bookingRoutes = require('./routes/booking.routes');
const transactionRoutes = require('./routes/transaction.routes');
const paymentRoutes = require('./routes/payment.routes');
const notificationRoutes = require('./routes/notification.routes');
const advancedRoutes = require('./routes/advanced.routes');
const complaintRoutes = require('./routes/complaint.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const seoRoutes = require('./routes/seo.routes');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rbac', rbacRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/taxonomies', taxonomyRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/buyer', buyerRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/broker', brokerRoutes);
app.use('/api/developer', developerRoutes);
app.use('/api/legal', legalRoutes);
app.use('/api/engagement', engagementRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/advanced', advancedRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/seo', seoRoutes);

// Basic routes
app.get('/', (req, res) => {
  res.json({
    name: 'Garcity Backend API',
    status: 'running',
    endpoints: {
      health: '/api/health',
      message: '/api/message',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        logout: 'POST /api/auth/logout',
        forgotPassword: 'POST /api/auth/forgot-password',
        resetPassword: 'POST /api/auth/reset-password',
      }
    }
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Garcity Backend API is healthy',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/message', (req, res) => {
  res.json({
    message: 'Hello from Garcity Node.js Backend!'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
});
