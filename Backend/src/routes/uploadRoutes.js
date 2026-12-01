const express = require('express');
const fs = require('fs');
const router = express.Router();

const uploadItemImage = require('../middleware/uploadItemMiddleware');
const { hasImageSignature } = require('../utils/helpers');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// POST /api/upload   (multipart/form-data, field name: "image")
// Returns { success, url } where url looks like /uploads/items/xxxx.jpg
router.post('/', protect, authorize('student', 'staff'), (req, res) => {
  uploadItemImage(req, res, (error) => {
    if (error) {
      const message =
        error.code === 'LIMIT_FILE_SIZE'
          ? 'The image must be 5 MB or smaller.'
          : error.message;

      return res.status(400).json({ success: false, message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image' });
    }

    if (!hasImageSignature(req.file.path)) {
      fs.unlink(req.file.path, () => {});

      return res.status(400).json({
        success: false,
        message: 'The file is not a valid JPG, PNG or WEBP image.',
      });
    }

    return res.status(201).json({
      success: true,
      url: `/uploads/items/${req.file.filename}`,
    });
  });
});

module.exports = router;
