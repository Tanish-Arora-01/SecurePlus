// API routes for Secure+
const express = require('express');
const router = express.Router();
const UserData = require('../models/UserData');
const authMiddleware = require('../middleware/auth');
const upload = require('../config/multer');
const { PutObjectCommand } = require('@aws-sdk/client-s3');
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
    const uniqueFilename = `secureplus/${crypto.randomBytes(16).toString('hex')}${fileExtension}`;
    const bucketName = 'secureplus';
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

module.exports = router;
