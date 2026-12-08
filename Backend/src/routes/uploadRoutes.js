const express = require('express');
const router = express.Router();

const uploadItemImage = require('../middleware/uploadItemMiddleware');
const { hasImageSignature } = require('../utils/helpers');
const { uploadImageBuffer } = require('../utils/cloudinary');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// POST /api/upload (multipart/form-data, field name: "image")
// Returns a permanent HTTPS Cloudinary URL; the image itself is not saved locally.
router.post('/', protect, authorize('student', 'staff'), (req, res) => {
  uploadItemImage(req, res, async (error) => {
    if (error) {
      const message = error.code === 'LIMIT_FILE_SIZE'
        ? 'The image must be 5 MB or smaller.'
        : error.message;
      return res.status(400).json({ success: false, message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image' });
    }

    if (!hasImageSignature(req.file.buffer)) {
      return res.status(400).json({
        success: false,
        message: 'The file is not a valid JPG, PNG or WEBP image.',
      });
    }

    try {
      const uploaded = await uploadImageBuffer(req.file.buffer, {
        folder: 'items',
        userId: req.user.userId,
        mimetype: req.file.mimetype,
        filename: req.file.originalname,
      });

      return res.status(201).json({ success: true, url: uploaded.url });
    } catch (uploadError) {
      console.error('Item image cloud upload error:', uploadError.message);
      return res.status(502).json({
        success: false,
        message: 'Image upload to cloud storage failed. Please try again.',
      });
    }
  });
});

module.exports = router;
