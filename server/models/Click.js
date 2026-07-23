const mongoose = require('mongoose');

const clickSchema = new mongoose.Schema({
  url: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Url',
    required: true
  },
  ip: {
    type: String
  },
  userAgent: {
    type: String
  },
  browser: {
    type: String
  },
  device: {
    type: String
  },
  os: {
    type: String
  },
  country: {
    type: String
  },
  city: {
    type: String
  },
  referrer: {
    type: String
  },
  clickedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for analytics queries
clickSchema.index({ url: 1, clickedAt: -1 });
clickSchema.index({ clickedAt: -1 });

module.exports = mongoose.model('Click', clickSchema);
