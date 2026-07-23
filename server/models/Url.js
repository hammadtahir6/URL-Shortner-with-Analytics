const mongoose = require('mongoose');
const { nanoid } = require('nanoid');

const urlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: true,
    trim: true
  },

  shortCode: {
    type: String,
    required: true,
    unique: true,
    default: () => nanoid(8)
  },

  customSlug: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  clicks: {
    type: Number,
    default: 0
  },

  qrCode: String,

  createdAt: {
    type: Date,
    default: Date.now
  },

  expiresAt: Date

});

// Keep ONLY this index
urlSchema.index({ user: 1 });

module.exports = mongoose.model('Url', urlSchema);