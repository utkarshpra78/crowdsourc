const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');
const Business = require('../models/Business');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/reviews';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all reviews (approved only for non-admins)
router.get('/', auth, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { status: 'approved' };
    const reviews = await Review.find(filter)
      .populate('business', 'name category')
      .populate('user', 'username')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reviews for a business
router.get('/business/:businessId', async (req, res) => {
  try {
    const reviews = await Review.find({ 
      business: req.params.businessId,
      status: 'approved'
    })
      .populate('user', 'username')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit review
router.post('/', auth, (req, res, next) => {
  upload.array('photos', 5)(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: 'File size too large. Maximum 5MB per file.' });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({ message: 'Too many files. Maximum 5 photos allowed.' });
        }
      }
      return res.status(400).json({ message: err.message || 'File upload error' });
    }
    next();
  });
}, async (req, res) => {
  try {
    const { business, title, content } = req.body;
    
    // Parse nested ratings from FormData (ratings[quality], ratings[service], ratings[value])
    const ratings = {
      quality: parseInt(req.body['ratings[quality]'] || req.body.ratings?.quality || 5),
      service: parseInt(req.body['ratings[service]'] || req.body.ratings?.service || 5),
      value: parseInt(req.body['ratings[value]'] || req.body.ratings?.value || 5)
    };

    // Validation
    if (!business) {
      return res.status(400).json({ message: 'Business ID is required' });
    }
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Content is required' });
    }
    if (ratings.quality < 1 || ratings.quality > 5) {
      return res.status(400).json({ message: 'Quality rating must be between 1 and 5' });
    }
    if (ratings.service < 1 || ratings.service > 5) {
      return res.status(400).json({ message: 'Service rating must be between 1 and 5' });
    }
    if (ratings.value < 1 || ratings.value > 5) {
      return res.status(400).json({ message: 'Value rating must be between 1 and 5' });
    }

    // Check if business exists
    const businessDoc = await Business.findById(business);
    if (!businessDoc) {
      return res.status(404).json({ message: 'Business not found' });
    }

    // Check if user already reviewed this business
    const existingReview = await Review.findOne({ business, user: req.user._id });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this business' });
    }

    // Handle photo uploads
    const photos = req.files ? req.files.map(file => `/uploads/reviews/${file.filename}`) : [];

    const review = new Review({
      business,
      user: req.user._id,
      title,
      content,
      ratings,
      photos,
      status: 'pending'
    });

    await review.save();
    await review.populate('user', 'username');
    await review.populate('business', 'name');

    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's reviews
router.get('/my-reviews', auth, async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('business', 'name category')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
