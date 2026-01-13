import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './BusinessDetail.css';

const BusinessDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const [business, setBusiness] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  useEffect(() => {
    fetchBusiness();
    
    // Check if we're coming from review submission
    if (location.state?.reviewSubmitted) {
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 5000);
    }
  }, [id, location]);

  // Refresh when navigating back to this page
  useEffect(() => {
    const handleFocus = () => {
      fetchBusiness();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [id]);

  const [isBusinessOwner, setIsBusinessOwner] = useState(false);

  const fetchBusiness = async () => {
    try {
      const response = await axios.get(`/api/businesses/${id}`);
      setBusiness(response.data.business);
      setReviews(response.data.reviews);
      
      // Check if current user is the business owner
      if (isAuthenticated && user && response.data.business.createdBy) {
        const ownerId = typeof response.data.business.createdBy === 'object' 
          ? response.data.business.createdBy._id || response.data.business.createdBy.id
          : response.data.business.createdBy;
        setIsBusinessOwner(ownerId === user.id);
      }
    } catch (error) {
      console.error('Error fetching business:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReview = async (reviewId) => {
    try {
      await axios.put(`/api/admin/reviews/${reviewId}/approve`);
      fetchBusiness(); // Refresh to show updated reviews
    } catch (error) {
      console.error('Error approving review:', error);
      alert('Failed to approve review');
    }
  };

  const handleRejectReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to reject this review?')) {
      return;
    }
    try {
      await axios.put(`/api/admin/reviews/${reviewId}/reject`);
      fetchBusiness(); // Refresh to show updated reviews
    } catch (error) {
      console.error('Error rejecting review:', error);
      alert('Failed to reject review');
    }
  };

  const renderStars = (rating) => {
    if (!rating || rating === 0) {
      return Array(5).fill(0).map((_, i) => (
        <span key={i} className="star empty">★</span>
      ));
    }

    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = [];

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="star">★</span>);
    }
    if (hasHalfStar) {
      stars.push(<span key="half" className="star">☆</span>);
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="star empty">★</span>);
    }

    return stars;
  };

  if (loading) {
    return <div className="container"><p>Loading...</p></div>;
  }

  if (!business) {
    return <div className="container"><p>Business not found</p></div>;
  }

  return (
    <div className="container">
      <div className="business-header">
        <h1>{business.name}</h1>
        <p className="category">{business.category}</p>
        <div className="rating-section">
          <div className="rating">
            {renderStars(business.averageRating || 0)} 
            <span className="rating-value">{(business.averageRating || 0).toFixed(1)}</span>
          </div>
          <p className="reviews-count">{business.totalReviews || 0} reviews</p>
        </div>
        {business.ratings && (
          <div className="detailed-ratings">
            <p>Quality: {(business.ratings.quality || 0).toFixed(1)} ⭐</p>
            <p>Service: {(business.ratings.service || 0).toFixed(1)} ⭐</p>
            <p>Value: {(business.ratings.value || 0).toFixed(1)} ⭐</p>
          </div>
        )}
      </div>

      <div className="business-info card">
        {business.description && <p>{business.description}</p>}
        {business.address && (
          <div className="address">
            <h3>Address</h3>
            <p>
              {business.address.street && `${business.address.street}, `}
              {business.address.city && `${business.address.city}, `}
              {business.address.state && `${business.address.state} `}
              {business.address.zipCode && business.address.zipCode}
            </p>
          </div>
        )}
        {business.phone && <p><strong>Phone:</strong> {business.phone}</p>}
        {business.website && (
          <p><strong>Website:</strong> <a href={business.website} target="_blank" rel="noopener noreferrer">{business.website}</a></p>
        )}
      </div>

      <div className="reviews-section">
        <div className="reviews-header">
          <h2>Reviews ({reviews.filter(r => r.status === 'approved').length})</h2>
          {isAuthenticated && (
            <Link to={`/businesses/${id}/review`} className="btn btn-primary">
              Write a Review
            </Link>
          )}
        </div>

        {showSuccessMessage && (
          <div className="alert alert-success">
            Your review has been submitted and is pending approval. You can see it below.
          </div>
        )}

        {reviews.length === 0 ? (
          <p>No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="review-card">
              {review.status === 'pending' && (
                <div className="alert alert-success" style={{ marginBottom: '15px', padding: '10px', fontSize: '14px' }}>
                  ⏳ Pending Approval - {isBusinessOwner ? 'Waiting for your approval' : 'Waiting for admin approval'}
                  {isBusinessOwner && (
                    <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => handleApproveReview(review._id)}
                        className="btn btn-success"
                        style={{ fontSize: '12px', padding: '5px 15px' }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectReview(review._id)}
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '5px 15px' }}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              )}
              <h4>{review.title}</h4>
              <div className="review-meta">
                By {review.user?.username} on {new Date(review.createdAt).toLocaleDateString()}
              </div>
              <div className="review-ratings">
                <p>Quality: {review.ratings.quality} ⭐</p>
                <p>Service: {review.ratings.service} ⭐</p>
                <p>Value: {review.ratings.value} ⭐</p>
              </div>
              <p>{review.content}</p>
              {review.photos && review.photos.length > 0 && (
                <div className="review-photos">
                  {review.photos.map((photo, idx) => (
                    <img
                      key={idx}
                      src={photo.startsWith('http') ? photo : `http://localhost:5000${photo}`}
                      alt={`Review photo ${idx + 1}`}
                      className="review-photo"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BusinessDetail;
