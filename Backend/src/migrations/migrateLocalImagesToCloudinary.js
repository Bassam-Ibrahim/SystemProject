require('dotenv').config();

const fs = require('node:fs/promises');
const path = require('node:path');
const mongoose = require('mongoose');
const dns = require('node:dns');
const Profile = require('../models/Profile');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { hasImageSignature } = require('../utils/helpers');
const { uploadImageBuffer } = require('../utils/cloudinary');

const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');
const LEGACY_URL_PATTERN = /^\/uploads\/(items|profiles)\/([A-Za-z0-9._-]+)$/;
// Match the DNS resolver configuration used by the app's MongoDB connector.
dns.setServers(['1.1.1.1', '8.8.8.8']);

const EXTENSION_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const uploadedByLegacyUrl = new Map();
let migratedCount = 0;
let skippedCount = 0;

const getUploaderId = (filename, fallbackUserId) => {
  const match = filename.match(/^(?:item|profile)-([a-f\d]{24})-/i);
  return match ? match[1] : String(fallbackUserId || '');
};

const migrateLegacyImage = async (legacyUrl, fallbackUserId) => {
  if (uploadedByLegacyUrl.has(legacyUrl)) return uploadedByLegacyUrl.get(legacyUrl);

  const match = typeof legacyUrl === 'string' ? legacyUrl.match(LEGACY_URL_PATTERN) : null;
  if (!match) return null;

  const [, imageKind, filename] = match;
  const localDirectory = path.resolve(UPLOADS_ROOT, imageKind);
  const localPath = path.resolve(localDirectory, filename);
  if (!localPath.startsWith(`${localDirectory}${path.sep}`)) return null;

  const mimetype = EXTENSION_TO_MIME[path.extname(filename).toLowerCase()];
  const userId = getUploaderId(filename, fallbackUserId);
  if (!mimetype || !/^[a-f\d]{24}$/i.test(userId)) {
    console.warn(`Skipped legacy image with an unrecognized filename: ${filename}`);
    skippedCount += 1;
    return null;
  }

  let buffer;
  try {
    buffer = await fs.readFile(localPath);
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.warn(`Local image file is missing; left database URL unchanged: ${legacyUrl}`);
      skippedCount += 1;
      return null;
    }
    throw error;
  }

  if (!hasImageSignature(buffer)) {
    console.warn(`Local file is not a supported image; left database URL unchanged: ${legacyUrl}`);
    skippedCount += 1;
    return null;
  }

  const uploaded = await uploadImageBuffer(buffer, {
    folder: imageKind,
    userId,
    mimetype,
    filename,
  });

  const value = { url: uploaded.url, publicId: uploaded.publicId };
  uploadedByLegacyUrl.set(legacyUrl, value);
  migratedCount += 1;
  return value;
};

const run = async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from Backend/.env');
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error('Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET before migrating images.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB. Migrating legacy local image URLs to Cloudinary...');

  const profiles = await Profile.find({ profileImage: /^\/uploads\/profiles\// });
  for (const profile of profiles) {
    const uploaded = await migrateLegacyImage(profile.profileImage, profile.user);
    if (!uploaded) continue;
    profile.profileImage = uploaded.url;
    profile.profileImagePublicId = uploaded.publicId;
    await profile.save();
  }

  const items = await Item.find({ imageUrl: /^\/uploads\/items\// });
  for (const item of items) {
    const uploaded = await migrateLegacyImage(item.imageUrl, item.user);
    if (!uploaded) continue;
    item.imageUrl = uploaded.url;
    item.imagePublicId = uploaded.publicId;
    await item.save();
  }

  const claims = await Claim.find({ evidenceImage: /^\/uploads\/items\// });
  for (const claim of claims) {
    const uploaded = await migrateLegacyImage(claim.evidenceImage, claim.claimant);
    if (!uploaded) continue;
    claim.evidenceImage = uploaded.url;
    claim.evidenceImagePublicId = uploaded.publicId;
    await claim.save();
  }

  console.log(`Image migration finished. Cloud uploads: ${migratedCount}. Unresolved local images: ${skippedCount}.`);
  console.log('Local files were kept as a rollback backup. Delete them only after verifying the migrated images in the application.');
};

run()
  .catch((error) => {
    console.error('Cloud image migration failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
