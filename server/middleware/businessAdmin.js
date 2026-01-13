const jwt = require('jsonwebtoken');
const Business = require('../models/Business');
const Review = require('../models/Review');
const User = require('../models/User');

// Middleware to check if user is business owner or admin
const businessAdminOrAdmin = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;

    // If user is global admin, allow access
    if (user.role === 'admin') {
      return next();
    }

    // Check if user owns the business (for review approval routes)
    const reviewId = req.params.id;
    if (reviewId) {
      const review = await Review.findById(reviewId);
      if (!review) {
        return res.status(404).json({ message: 'Review not found' });
      }

      const business = await Business.findById(review.business);
      if (business && business.createdBy.toString() === user._id.toString()) {
        req.user.isBusinessAdmin = true;
        return next();
      }
    }

    // Check if user owns the business (for business-specific routes)
    const businessId = req.params.businessId || req.query.businessId;
    if (businessId) {
      const business = await Business.findById(businessId);
      if (business && business.createdBy.toString() === user._id.toString()) {
        req.user.isBusinessAdmin = true;
        return next();
      }
    }

    return res.status(403).json({ 
      message: 'Access denied. You must be the business owner or an admin.' 
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token is not valid' });
    }
    console.error('Business admin middleware error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { businessAdminOrAdmin };
