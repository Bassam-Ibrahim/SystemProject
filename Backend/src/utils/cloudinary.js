const crypto = require('node:crypto');

const DEFAULT_UPLOAD_FOLDER = 'campus-lost-and-found';

const getCloudinaryConfig = () => {
  const configuredFolder = (process.env.CLOUDINARY_UPLOAD_FOLDER || '')
    .trim()
    .replace(/^\/+|\/+$/g, '');

  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    apiKey: process.env.CLOUDINARY_API_KEY?.trim(),
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim(),
    uploadFolder: configuredFolder || DEFAULT_UPLOAD_FOLDER,
  };
};

const isCloudinaryConfigured = () => {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
};

const requireCloudinaryConfig = () => {
  const config = getCloudinaryConfig();
  if (!config.cloudName || !config.apiKey || !config.apiSecret) {
    throw new Error(
      'Cloud image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
  }
  return config;
};

const cloudinaryRequest = async (endpoint, form) => {
  const { cloudName, apiKey, apiSecret } = requireCloudinaryConfig();
  const authorization = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${endpoint}`,
    {
      method: 'POST',
      headers: { Authorization: `Basic ${authorization}` },
      body: form,
    }
  );

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`Cloud image storage returned an unreadable response (${response.status}).`);
  }

  if (!response.ok) {
    const message = payload?.error?.message || `Cloud image upload failed (${response.status}).`;
    throw new Error(message);
  }

  return payload;
};

const uploadImageBuffer = async (buffer, { folder, userId, mimetype, filename }) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('The uploaded image is empty or invalid.');
  }

  if (!folder || !userId || !mimetype) {
    throw new Error('Missing image upload metadata.');
  }

  const config = requireCloudinaryConfig();
  const safeFolder = folder.replace(/^\/+|\/+$/g, '');
  const publicId = `${config.uploadFolder}/${safeFolder}/${userId}/${crypto.randomUUID()}`;
  const form = new FormData();

  form.set('file', new Blob([buffer], { type: mimetype }), filename || 'image');
  form.set('public_id', publicId);
  form.set('overwrite', 'false');

  const result = await cloudinaryRequest('image/upload', form);

  if (!result.secure_url || !result.public_id) {
    throw new Error('Cloud image storage did not return an image URL.');
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
    format: result.format || '',
    bytes: result.bytes || buffer.length,
  };
};

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return false;

  const form = new FormData();
  form.set('public_id', publicId);
  form.set('invalidate', 'true');

  const result = await cloudinaryRequest('image/destroy', form);
  return result.result === 'ok' || result.result === 'not found';
};

// Extract only URLs belonging to this app's Cloudinary environment and folder.
// The public ID is used server-side for safe deletion and ownership checks.
const getCloudinaryPublicId = (imageUrl) => {
  if (typeof imageUrl !== 'string' || !imageUrl) return null;

  const { cloudName, uploadFolder } = getCloudinaryConfig();
  if (!cloudName) return null;

  try {
    const parsed = new URL(imageUrl);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'res.cloudinary.com') return null;

    const segments = parsed.pathname.split('/').filter(Boolean).map(decodeURIComponent);
    if (segments[0] !== cloudName || segments[1] !== 'image' || segments[2] !== 'upload') {
      return null;
    }

    const assetParts = segments.slice(3);
    if (assetParts.length === 0) return null;
    if (/^v\d+$/.test(assetParts[0])) assetParts.shift();
    if (assetParts.length === 0) return null;

    const last = assetParts.pop().replace(/\.[a-z0-9]+$/i, '');
    if (!last) return null;
    assetParts.push(last);

    const publicId = assetParts.join('/');
    if (!publicId.startsWith(`${uploadFolder}/`)) return null;
    return publicId;
  } catch {
    return null;
  }
};

const getOwnedItemImagePublicId = (imageUrl, userId) => {
  const publicId = getCloudinaryPublicId(imageUrl);
  const { uploadFolder } = getCloudinaryConfig();
  if (!publicId || !userId) return null;

  return publicId.startsWith(`${uploadFolder}/items/${userId}/`) ? publicId : null;
};

module.exports = {
  getCloudinaryConfig,
  isCloudinaryConfigured,
  uploadImageBuffer,
  deleteCloudinaryImage,
  getCloudinaryPublicId,
  getOwnedItemImagePublicId,
};
