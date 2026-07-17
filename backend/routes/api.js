// API routes for Polaris
const express = require('express');
const router = express.Router();
const UserData = require('../models/UserData');
const authMiddleware = require('../middleware/auth');
const upload = require('../config/multer');
const { PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const r2Client = require('../config/r2');
const crypto = require('crypto');
const path = require('path');

// ============================================================
// Protected profile route
// ============================================================
router.get('/profile', authMiddleware, async (req, res) => {
  res.json({ message: 'Protected profile route', userId: req.user.userId });
});

// ============================================================
// Upload image — requires authentication
// ============================================================
router.post('/upload', authMiddleware, upload.single('image'), async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded.' });
  }

  try {
    const fileExtension = path.extname(req.file.originalname) || '.png';
    const uniqueFilename = `polaris/${crypto.randomBytes(16).toString('hex')}${fileExtension}`;
    const bucketName = process.env.R2_BUCKET_NAME || 'secureplus';
    const publicDomain = process.env.R2_PUBLIC_URL || 'https://cdn.tanisharora.me';
    
    // Construct final URL
    // If publicDomain is https://cdn.tanisharora.me, and custom domain maps directly to the bucket root
    const finalUrl = `${publicDomain}/${uniqueFilename}`;

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: uniqueFilename,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    });

    await r2Client.send(command);

    try {
      const userData = new UserData({
        userId: req.user.userId,
        imageUrl: finalUrl,
      });
      await userData.save();

      req.log.info(
        { imageId: userData._id, userId: req.user.userId },
        'Image uploaded successfully to R2'
      );

      return res.json({
        imageUrl: finalUrl,
        id: userData._id,
      });
    } catch (dbErr) {
      req.log.error({ err: dbErr }, 'Failed to save image metadata to DB');
      return res.status(500).json({ error: 'Failed to save image metadata.' });
    }
  } catch (err) {
    req.log.error({ err }, 'R2 upload failed');
    return res.status(500).json({ error: 'Storage upload failed.' });
  }
});

// ============================================================
// Get user's images — requires authentication, scoped to user
// ============================================================
router.get('/images', authMiddleware, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [images, total] = await Promise.all([
      UserData.find({ userId: req.user.userId })
        .sort({ uploadDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      UserData.countDocuments({ userId: req.user.userId }),
    ]);

    const out = images.map((i) => ({
      imageUrl: i.imageUrl,
      id: i._id,
      uploadDate: i.uploadDate,
    }));
    
    return res.json({
      images: out,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// Delete user's image — requires authentication, scoped to user
// ============================================================
router.delete('/images/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Find the image by ID first
    const imageDoc = await UserData.findById(id);
    
    if (!imageDoc) {
      return res.status(404).json({ error: 'Image not found.' });
    }

    if (imageDoc.userId.toString() !== req.user.userId.toString()) {
      return res.status(403).json({ error: 'Unauthorized to delete this image.' });
    }

    // Extract key from URL
    // URL format: https://cdn.tanisharora.me/polaris/[hash].png
    const publicDomain = process.env.R2_PUBLIC_URL || 'https://cdn.tanisharora.me';
    let key = imageDoc.imageUrl;
    if (key.startsWith(publicDomain)) {
      key = key.substring(publicDomain.length);
      // Remove leading slash if any
      if (key.startsWith('/')) {
        key = key.substring(1);
      }
    } else {
      // Fallback: try to extract everything after the last slash if it doesn't match the domain exactly
      const urlParts = new URL(imageDoc.imageUrl);
      key = urlParts.pathname.substring(1); // removes leading slash
    }

    const bucketName = process.env.R2_BUCKET_NAME || 'secureplus';

    // Delete from R2
    try {
      const deleteCommand = new DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
      });
      await r2Client.send(deleteCommand);
    } catch (r2Err) {
      req.log.error({ err: r2Err, key }, 'Failed to delete image from R2');
      // We log the error but still proceed to delete from DB to prevent orphaned DB entries
    }

    // Delete from DB
    await UserData.deleteOne({ _id: id });

    req.log.info({ imageId: id, userId: req.user.userId }, 'Image deleted successfully');
    
    return res.json({ message: 'Image deleted successfully.' });
  } catch (err) {
    req.log.error({ err }, 'Failed to delete image');
    next(err);
  }
});

module.exports = router;
