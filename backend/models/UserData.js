// MongoDB User Data Schema for Secure+
const mongoose = require('mongoose');

const UserDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  imageUrl: { type: String, required: true },
  redactedImageUrl: { type: String },
  sensitiveInfo: [{
    type: String // e.g., 'name', 'email', 'password', etc.
  }],
  uploadDate: { type: Date, default: Date.now },
  originResults: { type: Object }, // Results from Bing Visual Search

  // ── Detection explainability metadata ──
  detections: [{
    fieldType: { type: String },           // e.g., 'email', 'phone', 'name'
    matchedPattern: { type: String },       // which regex or keyword triggered
    confidence: { type: Number, min: 0, max: 100 }, // OCR confidence
    boundingBox: {
      x: Number,
      y: Number,
      width: Number,
      height: Number,
    },
    lineNumber: { type: Number },
  }],
});

// ── Compound indexes for analytics queries ──
UserDataSchema.index({ uploadDate: -1 });
UserDataSchema.index({ userId: 1, uploadDate: -1 });

module.exports = mongoose.model('UserData', UserDataSchema);
