const express = require('express');
const router = express.Router();

const {
  getProfile,
  updateProfile,
  uploadProfileImage,
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const handleProfileUpload = (req, res, next) => {
  upload(req, res, (error) => {
    if (error) {
      const message = error.code === 'LIMIT_FILE_SIZE'
        ? 'The image must be 5 MB or smaller.'
        : error.message;
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};

// Get current user's profile
router.get('/profile', protect, getProfile);

// Update current user's profile
router.put('/profile', protect, updateProfile);

// Upload profile picture to Cloudinary (memory-only upload)
router.post('/profile/image', protect, handleProfileUpload, uploadProfileImage);

module.exports = router;