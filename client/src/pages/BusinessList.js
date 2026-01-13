import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './BusinessList.css';

const BusinessList = () => {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    city: '',
    search: ''
  });

  useEffect(() => {
    fetchBusinesses();
  }, [filters]);

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.city) params.append('city', filters.city);
      if (filters.search) params.append('search', filters.search);

      const response = await axios.get(`/api/businesses?${params.toString()}`);
      setBusinesses(response.data);
    } catch (error) {
      console.error('Error fetching businesses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const renderStars = (rating) => {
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

  return (
    <div className="container">
      <h1>Browse Businesses</h1>

      <div className="filters">
        <form>
          <div className="form-group">
            <label>Search</label>
            <input
              type="text"
              name="search"
              placeholder="Search businesses..."
              value={filters.search}
              onChange={handleFilterChange}
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="">All Categories</option>
              <option value="restaurant">Restaurant</option>
              <option value="shop">Shop</option>
              <option value="service">Service</option>
              <option value="hotel">Hotel</option>
              <option value="entertainment">Entertainment</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>City</label>
            <input
              type="text"
              name="city"
              placeholder="Enter city..."
              value={filters.city}
              onChange={handleFilterChange}
            />
          </div>
        </form>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : businesses.length === 0 ? (
        <p>No businesses found.</p>
      ) : (
        <div className="grid">
          {businesses.map((business) => (
            <Link
              key={business._id}
              to={`/businesses/${business._id}`}
              className="business-card"
            >
              <h3>{business.name}</h3>
              <p className="category">{business.category}</p>
              {business.address?.city && (
                <p className="location">📍 {business.address.city}</p>
              )}
              <div className="rating">
                {renderStars(business.averageRating)} ({business.averageRating.toFixed(1)})
              </div>
              <p className="reviews-count">{business.totalReviews} reviews</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default BusinessList;
