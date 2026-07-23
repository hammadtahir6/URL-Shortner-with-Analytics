require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const urlRoutes = require('./routes/url');
const analyticsRoutes = require('./routes/analytics');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/urlshortener')
.then(() => {
    console.log('MongoDB connected successfully');
})
.catch(err => {
    console.log(err);
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/url', urlRoutes);
app.use('/api/analytics', analyticsRoutes);

// Redirect route for short URLs (must come after API routes)
app.get('/:code', async (req, res) => {
  try {
    const Url = require('./models/Url');
    const Click = require('./models/Click');
    const code = req.params.code;
    
    // Skip if it looks like an API route
    if (code.startsWith('api')) {
      return res.status(404).json({ message: 'Not found' });
    }
    
    // Find URL by custom slug or short code
    const url = await Url.findOne({
      $or: [
        { customSlug: code },
        { shortCode: code }
      ]
    });

    if (!url) {
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>URL Not Found</title>
          <style>
            body { font-family: Arial, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f5f5f5; }
            .container { text-align: center; padding: 40px; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            h1 { color: #e74c3c; }
            p { color: #666; }
            a { color: #3498db; text-decoration: none; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>URL Not Found</h1>
            <p>The short URL you're looking for doesn't exist or has been deleted.</p>
            <p><a href="/">Go to Dashboard</a></p>
          </div>
        </body>
        </html>
      `);
    }

    // Check if URL has expired
    if (url.expiresAt && new Date() > url.expiresAt) {
      return res.status(410).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>URL Expired</title>
          <style>
            body { font-family: Arial, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f5f5f5; }
            .container { text-align: center; padding: 40px; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            h1 { color: #f39c12; }
            p { color: #666; }
            a { color: #3498db; text-decoration: none; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>URL Expired</h1>
            <p>This short URL has expired and is no longer available.</p>
            <p><a href="/">Go to Dashboard</a></p>
          </div>
        </body>
        </html>
      `);
    }

    // Increment click count
    url.clicks += 1;
    await url.save();

    // Record click details
    const click = new Click({
      url: url._id,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      referrer: req.headers.referer || req.headers.referrer
    });

    // Parse user agent for device/browser info
    const userAgent = req.headers['user-agent'] || '';
    
    if (userAgent.includes('Mobile') || userAgent.includes('Android') || userAgent.includes('iPhone')) {
      click.device = 'Mobile';
    } else if (userAgent.includes('Tablet') || userAgent.includes('iPad')) {
      click.device = 'Tablet';
    } else {
      click.device = 'Desktop';
    }

    if (userAgent.includes('Chrome')) click.browser = 'Chrome';
    else if (userAgent.includes('Firefox')) click.browser = 'Firefox';
    else if (userAgent.includes('Safari')) click.browser = 'Safari';
    else if (userAgent.includes('Edge')) click.browser = 'Edge';
    else click.browser = 'Other';

    if (userAgent.includes('Windows')) click.os = 'Windows';
    else if (userAgent.includes('Mac')) click.os = 'MacOS';
    else if (userAgent.includes('Android')) click.os = 'Android';
    else if (userAgent.includes('iOS')) click.os = 'iOS';
    else if (userAgent.includes('Linux')) click.os = 'Linux';
    else click.os = 'Other';

    await click.save();

    // Redirect to original URL
    res.redirect(url.originalUrl);
  } catch (error) {
    console.error('Redirect error:', error);
    res.status(500).json({ message: 'Error redirecting', error: error.message });
  }
});

// Health Check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Server is running'
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(500).json({
        message: err.message
    });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;