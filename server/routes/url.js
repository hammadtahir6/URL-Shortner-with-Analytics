const express = require('express');
const validUrl = require('valid-url');
const QRCode = require('qrcode');
const Url = require('../models/Url');
const Click = require('../models/Click');
const auth = require('../middleware/auth');

const router = express.Router();

// Create short URL
router.post('/shorten', auth, async (req, res) => {
  try {
    const { originalUrl, customSlug, expiresAt } = req.body;

    // Validate URL
    if (!validUrl.isUri(originalUrl)) {
      return res.status(400).json({ message: 'Invalid URL' });
    }

    // Check if custom slug is already taken (only if provided)
    if (customSlug && customSlug.trim() !== '') {
      const existingSlug = await Url.findOne({ customSlug: customSlug.trim() });
      if (existingSlug) {
        return res.status(400).json({ message: 'Custom slug already taken' });
      }
    }

    // Create short URL
    const url = new Url({
      originalUrl,
      customSlug: customSlug && customSlug.trim() !== '' ? customSlug.trim() : undefined,
      user: req.user._id,
      expiresAt: expiresAt ? new Date(expiresAt) : null
    });

    await url.save();

    // Generate QR code
    const shortUrl = `${req.protocol}://${req.get('host')}/${url.customSlug || url.shortCode}`;
    const qrCode = await QRCode.toDataURL(shortUrl);
    url.qrCode = qrCode;
    await url.save();

    res.status(201).json({
      message: 'URL shortened successfully',
      url: {
        id: url._id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        customSlug: url.customSlug,
        shortUrl,
        qrCode: url.qrCode,
        clicks: url.clicks,
        createdAt: url.createdAt,
        expiresAt: url.expiresAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating short URL', error: error.message });
  }
});

// Get all URLs for user
router.get('/myurls', auth, async (req, res) => {
  try {
    const urls = await Url.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-__v');

    const urlsWithShortUrl = urls.map(url => ({
      ...url.toObject(),
      shortUrl: `${req.protocol}://${req.get('host')}/${url.customSlug || url.shortCode}`
    }));

    res.json({ urls: urlsWithShortUrl });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching URLs', error: error.message });
  }
});

// Get single URL details
router.get('/details/:id', auth, async (req, res) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, user: req.user._id });

    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    const shortUrl = `${req.protocol}://${req.get('host')}/${url.customSlug || url.shortCode}`;

    res.json({
      url: {
        ...url.toObject(),
        shortUrl
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching URL', error: error.message });
  }
});

// Delete URL
router.delete('/:id', auth, async (req, res) => {
  try {
    const url = await Url.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    // Delete associated clicks
    await Click.deleteMany({ url: req.params.id });

    res.json({ message: 'URL deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting URL', error: error.message });
  }
});

module.exports = router;
