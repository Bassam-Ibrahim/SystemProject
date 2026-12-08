const fs = require('node:fs');
const path = require('node:path');
const { getCloudinaryPublicId, getOwnedItemImagePublicId, deleteCloudinaryImage } = require('./cloudinary');

// Kept temporarily for images uploaded before Cloudinary was introduced.
const LEGACY_ITEM_IMAGE_URL_REGEX = /^\/uploads\/items\/(item-([a-f\d]{24})-[A-Za-z0-9._-]+)$/i;
const ITEM_UPLOADS_DIR = path.join(__dirname, '../../uploads/items');

// New images must be in the current user's Cloudinary folder. Legacy local URLs
// are accepted only during the one-time image migration period.
const isOwnUploadedImage = (url, userId) => {
  if (typeof url !== 'string' || !userId) return false;
  if (getOwnedItemImagePublicId(url, userId)) return true;

  const legacyMatch = url.match(LEGACY_ITEM_IMAGE_URL_REGEX);
  return Boolean(legacyMatch && legacyMatch[2].toLowerCase() === String(userId).toLowerCase());
};

// Strict 24-hex check (mongoose isValid() also accepts any 12 character string)
const isValidId = (id) => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Query-string values can be arrays/objects: only accept plain strings
const queryString = (value) => (typeof value === 'string' ? value.trim() : '');

// Delete an image only when it belongs to this app. Cloudinary deletion is
// used for new images; local deletion exists only to clean up pre-migration files.
const removeItemImage = async (imageUrl) => {
  if (!imageUrl) return;

  const publicId = getCloudinaryPublicId(imageUrl);
  if (publicId && publicId.includes('/items/')) {
    try {
      await deleteCloudinaryImage(publicId);
    } catch (error) {
      console.error('Cloud image deletion error:', error.message);
    }
    return;
  }

  const legacyMatch = imageUrl.match(LEGACY_ITEM_IMAGE_URL_REGEX);
  if (!legacyMatch) return;

  const filePath = path.join(ITEM_UPLOADS_DIR, path.basename(imageUrl));
  fs.unlink(filePath, (error) => {
    if (error && error.code !== 'ENOENT') {
      console.error('Legacy local image deletion error:', error.message);
    }
  });
};

// Validate the actual file signature, not only the browser-provided MIME type.
// New uploads pass a Buffer from Multer memoryStorage. A path is supported only
// for the one-time migration utility and older local-file checks.
const hasImageSignature = (source) => {
  try {
    let buffer;
    if (Buffer.isBuffer(source)) {
      buffer = source;
    } else if (typeof source === 'string') {
      buffer = Buffer.alloc(12);
      const fd = fs.openSync(source, 'r');
      try {
        fs.readSync(fd, buffer, 0, 12, 0);
      } finally {
        fs.closeSync(fd);
      }
    } else {
      return false;
    }

    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng = buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
    const isWebp = buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP';

    return isJpeg || isPng || isWebp;
  } catch {
    return false;
  }
};

module.exports = {
  LEGACY_ITEM_IMAGE_URL_REGEX,
  isOwnUploadedImage,
  isValidId,
  escapeRegex,
  queryString,
  removeItemImage,
  hasImageSignature,
};
