const express = require('express');
const cors = require('cors');
const path = require('path');

// Register the one-to-one User -> Profile virtual population model.
require('./models/Profile');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Legacy local images remain readable during migration. New uploads go directly
// from Multer memory storage to Cloudinary and never write to this directory.
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes (هتفعل تلقائي لما الفريق يكتب الكود بتاعهم)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/profileRoutes'));
app.use('/api/items', require('./routes/itemRoutes'));
app.use('/api/claims', require('./routes/claimRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/admin', require('./routes/adminContentRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
// Base Route
app.get('/', (req, res) => {
  res.send('Campus Lost & Found API is running...');
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error Handler (invalid JSON body, unexpected errors)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON body' });
  }

  console.error('Unhandled error:', err.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

module.exports = app;