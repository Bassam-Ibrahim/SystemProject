const express = require('express');
const router = express.Router();

const uploadItemImage = require('../middleware/uploadItemMiddleware');
const { hasImageSignature } = require('../utils/helpers');
const { uploadImageBuffer } = require('../utils/cloudinary');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { getOwnedItemImagePublicId, deleteCloudinaryImage } = require('../utils/cloudinary');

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


// DELETE /api/upload
// Removes an unreferenced image uploaded by the current user. This is used to
// clean up an image if the form that requested it is cancelled by a save error.
router.delete('/', protect, authorize('student', 'staff'), async (req, res) => {
  try {
    const imageUrl = req.body?.imageUrl;
    const publicId = getOwnedItemImagePublicId(imageUrl, req.user.userId);

    if (!publicId) {
      return res.status(400).json({ success: false, message: 'Invalid image or image ownership.' });
    }

    const [usedByItem, usedByClaim] = await Promise.all([
      Item.exists({ imageUrl }),
      Claim.exists({ evidenceImage: imageUrl }),
    ]);

    if (usedByItem || usedByClaim) {
      return res.status(409).json({
        success: false,
        message: 'This image is already attached to a saved item or claim.',
      });
    }

    await deleteCloudinaryImage(publicId);
    return res.status(200).json({ success: true, message: 'Unused image removed.' });
  } catch (error) {
    console.error('Cleanup uploaded image error:', error.message);
    return res.status(500).json({ success: false, message: 'Could not remove the unused image.' });
  }
});

module.exports = router;
