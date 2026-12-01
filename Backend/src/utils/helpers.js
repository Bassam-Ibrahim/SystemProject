const fs = require('fs');
const path = require('path');

// Only files uploaded through POST /api/upload may be attached to a post
const ITEM_IMAGE_URL_REGEX = /^\/uploads\/items\/[A-Za-z0-9._-]+$/;

const ITEM_UPLOADS_DIR = path.join(__dirname, '../../uploads/items');

// An image path is accepted only if it was uploaded by the same user (the user id is part of the file name)
const isOwnUploadedImage = (url, userId) =>
  typeof url === 'string' &&
  ITEM_IMAGE_URL_REGEX.test(url) &&
  url.startsWith(`/uploads/items/item-${userId}-`);

// Strict 24-hex check (mongoose isValid() also accepts any 12 character string)
const isValidId = (id) => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Query-string values can be arrays/objects: only accept plain strings
const queryString = (value) => (typeof value === 'string' ? value.trim() : '');

// Delete an uploaded post image from disk (ignored if it is not one of ours)
const removeItemImage = (imageUrl) => {
  if (!imageUrl || !ITEM_IMAGE_URL_REGEX.test(imageUrl)) return;

  const filePath = path.join(ITEM_UPLOADS_DIR, path.basename(imageUrl));

  fs.unlink(filePath, (error) => {
    if (error && error.code !== 'ENOENT') {
      console.error('Image deletion error:', error.message);
    }
  });
};

// Check the real file signature (the browser-supplied mimetype can be faked)
const hasImageSignature = (filePath) => {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buffer = Buffer.alloc(12);
    fs.readSync(fd, buffer, 0, 12, 0);
    fs.closeSync(fd);

    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng = buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isWebp =
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP';

    return isJpeg || isPng || isWebp;
  } catch {
    return false;
  }
};

module.exports = {
  ITEM_IMAGE_URL_REGEX,
  isOwnUploadedImage,
  isValidId,
  escapeRegex,
  queryString,
  removeItemImage,
  hasImageSignature,
};
