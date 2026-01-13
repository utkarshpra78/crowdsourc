const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');
const Business = require('../models/Business');
const { auth } = require('../middleware/auth');
const { uploadImage } = require('../utils/gridfs');

const router = express.Router();

const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(file.originalname.toLowerCase().split('.').pop());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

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
    
    const ratings = {
      quality: parseInt(req.body['ratings[quality]'] || req.body.ratings?.quality || 5),
      service: parseInt(req.body['ratings[service]'] || req.body.ratings?.service || 5),
      value: parseInt(req.body['ratings[value]'] || req.body.ratings?.value || 5)
    };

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

    const businessDoc = await Business.findById(business);
    if (!businessDoc) {
      return res.status(404).json({ message: 'Business not found' });
    }

    const existingReview = await Review.findOne({ business, user: req.user._id });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this business' });
    }

    const photoIds = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const fileId = await uploadImage(file);
          photoIds.push(fileId);
        } catch (error) {
          console.error('Error uploading image:', error);
        }
      }
    }

    const review = new Review({
      business,
      user: req.user._id,
      title,
      content,
      ratings,
      photos: photoIds,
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
