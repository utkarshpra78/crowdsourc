import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const MyReviews = () => {
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    fetchReviews();
  }, [isAuthenticated]);

  const fetchReviews = async () => {
    try {
      const response = await axios.get('/api/reviews/my-reviews');
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { class: 'status-pending', text: 'Pending' },
      approved: { class: 'status-approved', text: 'Approved' },
      rejected: { class: 'status-rejected', text: 'Rejected' }
    };
    const badge = badges[status] || badges.pending;
    return <span className={`status-badge ${badge.class}`}>{badge.text}</span>;
  };

  if (!isAuthenticated) {
    return (
      <div className="container">
        <p>Please login to view your reviews.</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>My Reviews</h1>
      {loading ? (
        <p>Loading...</p>
      ) : reviews.length === 0 ? (
        <p>You haven't submitted any reviews yet.</p>
      ) : (
        <div>
          {reviews.map((review) => (
            <div key={review._id} className="review-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                  <h3>
                    <Link to={`/businesses/${review.business?._id}`}>
                      {review.business?.name}
                    </Link>
                  </h3>
                  <h4>{review.title}</h4>
                </div>
                {getStatusBadge(review.status)}
              </div>
              <div className="review-meta">
                {new Date(review.createdAt).toLocaleDateString()}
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
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReviews;
