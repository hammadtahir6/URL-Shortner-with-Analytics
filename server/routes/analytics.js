const express = require('express');
const Url = require('../models/Url');
const Click = require('../models/Click');
const auth = require('../middleware/auth');

const router = express.Router();

// Get analytics for a specific URL
router.get('/:urlId', auth, async (req, res) => {
  try {
    const { urlId } = req.params;

    // Verify URL belongs to user
    const url = await Url.findOne({ _id: urlId, user: req.user._id });
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    // Get all clicks for this URL
    const clicks = await Click.find({ url: urlId }).sort({ clickedAt: -1 });

    // Calculate analytics
    const totalClicks = clicks.length;
    
    // Clicks over time (last 7 days)
    const clicksOverTime = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const dayClicks = clicks.filter(click => {
        const clickDate = new Date(click.clickedAt);
        return clickDate >= date && clickDate < nextDate;
      }).length;
      
      clicksOverTime.push({
        date: date.toISOString().split('T')[0],
        clicks: dayClicks
      });
    }

    // Device breakdown
    const deviceBreakdown = clicks.reduce((acc, click) => {
      acc[click.device || 'Unknown'] = (acc[click.device || 'Unknown'] || 0) + 1;
      return acc;
    }, {});

    // Browser breakdown
    const browserBreakdown = clicks.reduce((acc, click) => {
      acc[click.browser || 'Unknown'] = (acc[click.browser || 'Unknown'] || 0) + 1;
      return acc;
    }, {});

    // OS breakdown
    const osBreakdown = clicks.reduce((acc, click) => {
      acc[click.os || 'Unknown'] = (acc[click.os || 'Unknown'] || 0) + 1;
      return acc;
    }, {});

    // Recent clicks (last 10)
    const recentClicks = clicks.slice(0, 10).map(click => ({
      ip: click.ip,
      device: click.device,
      browser: click.browser,
      os: click.os,
      clickedAt: click.clickedAt
    }));

    res.json({
      analytics: {
        totalClicks,
        clicksOverTime,
        deviceBreakdown,
        browserBreakdown,
        osBreakdown,
        recentClicks
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics', error: error.message });
  }
});

// Get overall analytics for user
router.get('/overview/user', auth, async (req, res) => {
  try {
    // Get all URLs for user
    const urls = await Url.find({ user: req.user._id });
    const urlIds = urls.map(url => url._id);

    // Get all clicks for user's URLs
    const clicks = await Click.find({ url: { $in: urlIds } });

    // Total clicks across all URLs
    const totalClicks = clicks.length;

    // Total URLs
    const totalUrls = urls.length;

    // Clicks over time (last 30 days)
    const clicksOverTime = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const dayClicks = clicks.filter(click => {
        const clickDate = new Date(click.clickedAt);
        return clickDate >= date && clickDate < nextDate;
      }).length;
      
      clicksOverTime.push({
        date: date.toISOString().split('T')[0],
        clicks: dayClicks
      });
    }

    // Top performing URLs
    const topUrls = await Url.find({ user: req.user._id })
      .sort({ clicks: -1 })
      .limit(5)
      .select('originalUrl shortCode customSlug clicks createdAt');

    res.json({
      overview: {
        totalClicks,
        totalUrls,
        clicksOverTime,
        topUrls
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching overview', error: error.message });
  }
});

module.exports = router;
