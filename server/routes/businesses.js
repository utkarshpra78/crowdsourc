const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Business = require('../models/Business');
const Review = require('../models/Review');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all businesses with filters
router.get('/', [
  query('category').optional().isIn(['restaurant', 'shop', 'service', 'hotel', 'entertainment', 'other']),
  query('city').optional().trim(),
  query('search').optional().trim()
], async (req, res) => {
  try {
    const { category, city, search } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (city) filter['address.city'] = new RegExp(city, 'i');
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    const businesses = await Business.find(filter)
      .sort({ averageRating: -1, totalReviews: -1 })
      .populate('createdBy', 'username');

    res.json(businesses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Optional auth middleware - doesn't fail if no token
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (token) {
      const jwt = require('jsonwebtoken');
      const User = require('../models/User');
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      const user = await User.findById(decoded.userId).select('-password');
      if (user) {
        req.user = user;
      }
    }
  } catch (error) {
    // Ignore auth errors for optional auth
  }
  next();
};

// Get single business with reviews
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const business = await Business.findById(req.params.id).populate('createdBy', 'username');
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    // Get approved reviews
    const approvedReviews = await Review.find({ 
      business: req.params.id, 
      status: 'approved' 
    })
      .populate('user', 'username')
      .sort({ createdAt: -1 });

    // If user is authenticated, also get their pending review for this business
    let userPendingReview = null;
    if (req.user) {
      userPendingReview = await Review.findOne({
        business: req.params.id,
        user: req.user._id,
        status: 'pending'
      })
        .populate('user', 'username')
        .sort({ createdAt: -1 });
    }

    // Combine approved reviews with user's pending review (if exists)
    const reviews = userPendingReview 
      ? [userPendingReview, ...approvedReviews]
      : approvedReviews;

    res.json({ business, reviews });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create business (authenticated users)
router.post('/', auth, [
  body('name').trim().notEmpty().withMessage('Business name is required'),
  body('category').isIn(['restaurant', 'shop', 'service', 'hotel', 'entertainment', 'other']).withMessage('Invalid category'),
  body('address.city').optional().trim(),
  body('address.street').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const business = new Business({
      ...req.body,
      createdBy: req.user._id
    });

    await business.save();
    await business.populate('createdBy', 'username');

    res.status(201).json(business);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update business
router.put('/:id', auth, async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    // Only creator or admin can update
    if (business.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.assign(business, req.body);
    await business.save();

    res.json(business);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
