const fs = require('node:fs');
const path = require('node:path');
const User = require('../models/User');
const Profile = require('../models/Profile');
const { hasImageSignature } = require('../utils/helpers');
const { uploadImageBuffer, deleteCloudinaryImage } = require('../utils/cloudinary');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const profile = await Profile.findOne({ user: user._id }).select('+nationalId');
    if (!profile) return res.status(404).json({ success: false, message: 'User profile not found' });

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        fullName: profile.fullName,
        email: user.email,
        accountType: user.accountType,
        nationalId: profile.nationalId,
        college: profile.college,
        department: profile.department,
        phone: profile.phone,
        profession: profile.profession,
        status: user.status,
        profileImage: profile.profileImage,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

const updateProfile = async (req, res) => {
  let uploaded = null;

  try {
    const { fullName, college, department, phone, profession } = req.body || {};
    const removeProfileImage = req.body?.removeProfileImage === 'true';

    if (req.file && !hasImageSignature(req.file.buffer)) {
      return res.status(400).json({
        success: false,
        message: 'The file is not a valid JPG, PNG or WEBP image.',
      });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const profile = await Profile.findOne({ user: user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'User profile not found' });

    if (fullName !== undefined) {
      if (typeof fullName !== 'string' || fullName.trim().length < 2) {
        return res.status(400).json({ success: false, message: 'Invalid full name' });
      }
      profile.fullName = fullName.trim();
    }

    if (college !== undefined && user.accountType !== 'admin') {
      if (typeof college !== 'string' || !college.trim()) return res.status(400).json({ success: false, message: 'Invalid college' });
      profile.college = college.trim();
    }

    if (department !== undefined && user.accountType !== 'admin') {
      if (typeof department !== 'string' || !department.trim()) return res.status(400).json({ success: false, message: 'Invalid department' });
      profile.department = department.trim();
    }

    if (phone !== undefined && user.accountType !== 'admin') {
      if (typeof phone !== 'string' || !/^[+0-9\s()-]{7,20}$/.test(phone.trim())) {
        return res.status(400).json({ success: false, message: 'Invalid mobile number' });
      }
      profile.phone = phone.trim();
    }

    if (profession !== undefined && user.accountType === 'staff') {
      if (typeof profession !== 'string' || profession.trim().length < 2) return res.status(400).json({ success: false, message: 'Invalid profession' });
      profile.profession = profession.trim();
    }

    const oldImage = profile.profileImage;
    const oldPublicId = profile.profileImagePublicId;

    if (req.file) {
      uploaded = await uploadImageBuffer(req.file.buffer, {
        folder: 'profiles',
        userId: user._id.toString(),
        mimetype: req.file.mimetype,
        filename: req.file.originalname,
      });
      profile.profileImage = uploaded.url;
      profile.profileImagePublicId = uploaded.publicId;
    } else if (removeProfileImage) {
      profile.profileImage = '';
      profile.profileImagePublicId = '';
    }

    await profile.save();

    // Only remove the old asset after the replacement/removal is committed in MongoDB.
    if (oldImage && oldImage !== profile.profileImage) {
      if (oldPublicId) {
        try {
          await deleteCloudinaryImage(oldPublicId);
        } catch (deleteError) {
          console.error('Old profile cloud image deletion error:', deleteError.message);
        }
      } else if (oldImage.startsWith('/uploads/profiles/')) {
        deleteLegacyProfileImage(oldImage);
      }
    }

    uploaded = null; // The new asset is now referenced by the saved profile.

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        fullName: profile.fullName,
        email: user.email,
        accountType: user.accountType,
        college: profile.college,
        department: profile.department,
        phone: profile.phone,
        profession: profile.profession,
        status: user.status,
        profileImage: profile.profileImage,
      },
    });
  } catch (error) {
    if (uploaded?.publicId) {
      try {
        await deleteCloudinaryImage(uploaded.publicId);
      } catch (deleteError) {
        console.error('Failed to clean up incomplete profile update upload:', deleteError.message);
      }
    }

    console.error('Update profile error:', error.message);
    const message = error.message?.startsWith('Cloud image storage is not configured')
      ? error.message
      : 'Failed to update profile. Please try again.';
    return res.status(500).json({ success: false, message });
  }
};

const deleteLegacyProfileImage = (imageUrl) => {
  if (typeof imageUrl !== 'string' || !imageUrl.startsWith('/uploads/profiles/')) return;
  const filename = path.basename(imageUrl);
  if (!filename || filename !== imageUrl.split('/').pop()) return;
  const oldPath = path.join(__dirname, '../../uploads/profiles', filename);
  fs.unlink(oldPath, (error) => {
    if (error && error.code !== 'ENOENT') {
      console.error('Legacy profile image deletion error:', error.message);
    }
  });
};

module.exports = { getProfile, updateProfile };
