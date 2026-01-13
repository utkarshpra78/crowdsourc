import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home">
      <div className="hero">
        <h1>Discover and Review Local Businesses</h1>
        <p>Share your experiences and help others make informed decisions</p>
        <div className="hero-actions">
          <Link to="/businesses" className="btn btn-primary">
            Browse Businesses
          </Link>
          {!isAuthenticated && (
            <>
              <Link to="/register" className="btn btn-secondary">
                Get Started as User
              </Link>
              <Link to="/admin-login" className="btn btn-secondary" style={{ background: '#28a745' }}>
                Admin Login
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="features">
        <div className="feature-card">
          <h3>🔍 Find Businesses</h3>
          <p>Search and filter businesses by category, location, and ratings</p>
        </div>
        <div className="feature-card">
          <h3>⭐ Rate & Review</h3>
          <p>Share detailed reviews with ratings for quality, service, and value</p>
        </div>
        <div className="feature-card">
          <h3>📸 Add Photos</h3>
          <p>Upload photos to make your reviews more helpful and authentic</p>
        </div>
        <div className="feature-card">
          <h3>✅ Verified Reviews</h3>
          <p>All reviews are moderated to ensure quality and authenticity</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
