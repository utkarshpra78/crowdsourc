const express = require('express');
const Review = require('../models/Review');
const Business = require('../models/Business');
const { adminAuth } = require('../middleware/auth');
const { businessAdminOrAdmin } = require('../middleware/businessAdmin');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get pending reviews (admin sees all, business owner sees only their businesses)
router.get('/reviews/pending', auth, async (req, res) => {
  try {
    let filter = { status: 'pending' };

    // If not global admin, only show reviews for user's businesses
    if (req.user.role !== 'admin') {
      const userBusinesses = await Business.find({ createdBy: req.user._id }).select('_id');
      const businessIds = userBusinesses.map(b => b._id);
      filter.business = { $in: businessIds };
    }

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

// Get pending reviews for a specific business (business owner only)
router.get('/businesses/:businessId/reviews/pending', auth, async (req, res) => {
  try {
    const business = await Business.findById(req.params.businessId);
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    // Check if user is business owner or admin
    if (req.user.role !== 'admin' && business.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You must be the business owner.' });
    }

    const reviews = await Review.find({ 
      business: req.params.businessId,
      status: 'pending' 
    })
      .populate('user', 'username')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve review (admin or business owner)
router.put('/reviews/:id/approve', businessAdminOrAdmin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Verify business ownership if not global admin
    if (req.user.role !== 'admin') {
      const business = await Business.findById(review.business);
      if (!business || business.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You can only approve reviews for your own businesses' });
      }
    }

    review.status = 'approved';
    review.approvedBy = req.user._id;
    review.updatedAt = new Date();
    await review.save();

    // Update business ratings
    await updateBusinessRatings(review.business);

    await review.populate('user', 'username');
    await review.populate('business', 'name');

    res.json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reject review (admin or business owner)
router.put('/reviews/:id/reject', businessAdminOrAdmin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Verify business ownership if not global admin
    if (req.user.role !== 'admin') {
      const business = await Business.findById(review.business);
      if (!business || business.createdBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'You can only reject reviews for your own businesses' });
      }
    }

    const wasApproved = review.status === 'approved';
    const businessId = review.business;

    review.status = 'rejected';
    review.approvedBy = req.user._id;
    review.updatedAt = new Date();
    await review.save();

    // If the review was previously approved, recalculate business ratings
    if (wasApproved) {
      await updateBusinessRatings(businessId);
    }

    await review.populate('user', 'username');
    await review.populate('business', 'name');

    res.json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all businesses for management
router.get('/businesses', adminAuth, async (req, res) => {
  try {
    const businesses = await Business.find()
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    res.json(businesses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete business
router.delete('/businesses/:id', adminAuth, async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({ message: 'Business not found' });
    }

    // Delete all reviews for this business
    await Review.deleteMany({ business: req.params.id });

    await Business.findByIdAndDelete(req.params.id);

    res.json({ message: 'Business deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard stats (admin sees all, business owner sees only their businesses)
router.get('/dashboard', auth, async (req, res) => {
  try {
    let businessFilter = {};
    let reviewFilter = {};

    // If not global admin, filter by user's businesses
    if (req.user.role !== 'admin') {
      const userBusinesses = await Business.find({ createdBy: req.user._id }).select('_id');
      const businessIds = userBusinesses.map(b => b._id);
      businessFilter = { _id: { $in: businessIds } };
      reviewFilter = { business: { $in: businessIds } };
    }

    const totalBusinesses = await Business.countDocuments(businessFilter);
    const totalReviews = await Review.countDocuments(reviewFilter);
    const pendingReviews = await Review.countDocuments({ ...reviewFilter, status: 'pending' });
    const approvedReviews = await Review.countDocuments({ ...reviewFilter, status: 'approved' });
    const rejectedReviews = await Review.countDocuments({ ...reviewFilter, status: 'rejected' });

    const recentBusinesses = await Business.find(businessFilter)
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('createdBy', 'username');

    const recentReviews = await Review.find(reviewFilter)
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('business', 'name')
      .populate('user', 'username');

    res.json({
      stats: {
        totalBusinesses,
        totalReviews,
        pendingReviews,
        approvedReviews,
        rejectedReviews
      },
      recentBusinesses,
      recentReviews,
      isBusinessAdmin: req.user.role !== 'admin'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's businesses (for business admin)
router.get('/my-businesses', auth, async (req, res) => {
  try {
    const businesses = await Business.find({ createdBy: req.user._id })
      .sort({ createdAt: -1 })
      .populate('createdBy', 'username');

    res.json(businesses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to update business ratings
async function updateBusinessRatings(businessId) {
  const reviews = await Review.find({ business: businessId, status: 'approved' });
  
  if (reviews.length === 0) {
    await Business.findByIdAndUpdate(businessId, {
      averageRating: 0,
      totalReviews: 0,
      'ratings.quality': 0,
      'ratings.service': 0,
      'ratings.value': 0
    });
    return;
  }

  const totalQuality = reviews.reduce((sum, r) => sum + r.ratings.quality, 0);
  const totalService = reviews.reduce((sum, r) => sum + r.ratings.service, 0);
  const totalValue = reviews.reduce((sum, r) => sum + r.ratings.value, 0);
  const totalReviews = reviews.length;

  const avgQuality = totalQuality / totalReviews;
  const avgService = totalService / totalReviews;
  const avgValue = totalValue / totalReviews;
  const averageRating = (avgQuality + avgService + avgValue) / 3;

  await Business.findByIdAndUpdate(businessId, {
    averageRating: Math.round(averageRating * 10) / 10,
    totalReviews,
    'ratings.quality': Math.round(avgQuality * 10) / 10,
    'ratings.service': Math.round(avgService * 10) / 10,
    'ratings.value': Math.round(avgValue * 10) / 10
  });
}

module.exports = router;
