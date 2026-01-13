import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { isAdmin, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingReviews, setPendingReviews] = useState([]);
  const [myBusinesses, setMyBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isBusinessAdmin, setIsBusinessAdmin] = useState(false);
  const [showBusinessForm, setShowBusinessForm] = useState(false);
  const [businessFormData, setBusinessFormData] = useState({
    name: '',
    category: 'restaurant',
    description: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    phone: '',
    website: '',
    email: ''
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin-login');
      return;
    }
    // Check if user is admin
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchDashboardData();
  }, [isAuthenticated, isAdmin, navigate]);

  const fetchDashboardData = async () => {
    try {
      const [dashboardRes, reviewsRes, businessesRes] = await Promise.all([
        axios.get('/api/admin/dashboard'),
        axios.get('/api/admin/reviews/pending'),
        axios.get('/api/admin/my-businesses').catch(() => ({ data: [] }))
      ]);
      setStats(dashboardRes.data.stats);
      setPendingReviews(reviewsRes.data);
      setMyBusinesses(businessesRes.data || []);
      setIsBusinessAdmin(dashboardRes.data.isBusinessAdmin || false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // If user is not admin and has no businesses, redirect
      if (error.response?.status === 403 || error.response?.status === 401) {
        navigate('/');
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (reviewId) => {
    try {
      await axios.put(`/api/admin/reviews/${reviewId}/approve`);
      fetchDashboardData();
    } catch (error) {
      console.error('Error approving review:', error);
      alert('Failed to approve review');
    }
  };

  const handleReject = async (reviewId) => {
    if (!window.confirm('Are you sure you want to reject this review?')) {
      return;
    }
    try {
      await axios.put(`/api/admin/reviews/${reviewId}/reject`);
      fetchDashboardData();
    } catch (error) {
      console.error('Error rejecting review:', error);
      alert('Failed to reject review');
    }
  };

  const handleBusinessFormChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setBusinessFormData({
        ...businessFormData,
        address: {
          ...businessFormData.address,
          [addressField]: value
        }
      });
    } else {
      setBusinessFormData({
        ...businessFormData,
        [name]: value
      });
    }
  };

  const handleAddBusiness = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/businesses', businessFormData);
      alert('Business added successfully!');
      setBusinessFormData({
        name: '',
        category: 'restaurant',
        description: '',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: ''
        },
        phone: '',
        website: '',
        email: ''
      });
      setShowBusinessForm(false);
      fetchDashboardData();
    } catch (error) {
      console.error('Error adding business:', error);
      alert(error.response?.data?.message || 'Failed to add business');
    }
  };

  if (loading) {
    return <div className="container"><p>Loading...</p></div>;
  }

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        <button
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={activeTab === 'add-business' ? 'active' : ''}
          onClick={() => setActiveTab('add-business')}
        >
          Add Business
        </button>
        <button
          className={activeTab === 'reviews' ? 'active' : ''}
          onClick={() => setActiveTab('reviews')}
        >
          Pending Reviews ({pendingReviews.length})
        </button>
        {isBusinessAdmin && (
          <button
            className={activeTab === 'businesses' ? 'active' : ''}
            onClick={() => setActiveTab('businesses')}
          >
            My Businesses ({myBusinesses.length})
          </button>
        )}
      </div>

      {activeTab === 'dashboard' && stats && (
        <div className="dashboard-stats">
          <div className="stat-card">
            <h3>Total Businesses</h3>
            <p className="stat-number">{stats.totalBusinesses}</p>
          </div>
          <div className="stat-card">
            <h3>Total Reviews</h3>
            <p className="stat-number">{stats.totalReviews}</p>
          </div>
          <div className="stat-card">
            <h3>Pending Reviews</h3>
            <p className="stat-number">{stats.pendingReviews}</p>
          </div>
          <div className="stat-card">
            <h3>Approved Reviews</h3>
            <p className="stat-number">{stats.approvedReviews}</p>
          </div>
          <div className="stat-card">
            <h3>Rejected Reviews</h3>
            <p className="stat-number">{stats.rejectedReviews}</p>
          </div>
        </div>
      )}

      {activeTab === 'add-business' && (
        <div className="add-business-section">
          <h2>Add New Business</h2>
          <form onSubmit={handleAddBusiness} className="card">
            <div className="form-group">
              <label>Business Name *</label>
              <input
                type="text"
                name="name"
                value={businessFormData.name}
                onChange={handleBusinessFormChange}
                required
                placeholder="Enter business name"
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select
                name="category"
                value={businessFormData.category}
                onChange={handleBusinessFormChange}
                required
              >
                <option value="restaurant">Restaurant</option>
                <option value="shop">Shop</option>
                <option value="service">Service</option>
                <option value="hotel">Hotel</option>
                <option value="entertainment">Entertainment</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={businessFormData.description}
                onChange={handleBusinessFormChange}
                rows="4"
                placeholder="Enter business description"
              />
            </div>

            <h3 style={{ marginTop: '20px', marginBottom: '15px' }}>Address</h3>
            <div className="form-group">
              <label>Street</label>
              <input
                type="text"
                name="address.street"
                value={businessFormData.address.street}
                onChange={handleBusinessFormChange}
                placeholder="Street address"
              />
            </div>

            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                name="address.city"
                value={businessFormData.address.city}
                onChange={handleBusinessFormChange}
                placeholder="City"
              />
            </div>

            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                name="address.state"
                value={businessFormData.address.state}
                onChange={handleBusinessFormChange}
                placeholder="State"
              />
            </div>

            <div className="form-group">
              <label>Zip Code</label>
              <input
                type="text"
                name="address.zipCode"
                value={businessFormData.address.zipCode}
                onChange={handleBusinessFormChange}
                placeholder="Zip code"
              />
            </div>

            <div className="form-group">
              <label>Country</label>
              <input
                type="text"
                name="address.country"
                value={businessFormData.address.country}
                onChange={handleBusinessFormChange}
                placeholder="Country"
              />
            </div>

            <h3 style={{ marginTop: '20px', marginBottom: '15px' }}>Contact Information</h3>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                name="phone"
                value={businessFormData.phone}
                onChange={handleBusinessFormChange}
                placeholder="Phone number"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={businessFormData.email}
                onChange={handleBusinessFormChange}
                placeholder="Business email"
              />
            </div>

            <div className="form-group">
              <label>Website</label>
              <input
                type="url"
                name="website"
                value={businessFormData.website}
                onChange={handleBusinessFormChange}
                placeholder="https://example.com"
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Add Business
            </button>
          </form>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="pending-reviews">
          {pendingReviews.length === 0 ? (
            <p>No pending reviews</p>
          ) : (
            pendingReviews.map((review) => (
              <div key={review._id} className="review-card">
                <h3>{review.title}</h3>
                <div className="review-meta">
                  By {review.user?.username} for {review.business?.name} on{' '}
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
                <div className="review-actions">
                  <button
                    onClick={() => handleApprove(review._id)}
                    className="btn btn-success"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(review._id)}
                    className="btn btn-danger"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'businesses' && isBusinessAdmin && (
        <div className="my-businesses">
          <h2>My Businesses</h2>
          {myBusinesses.length === 0 ? (
            <p>You don't own any businesses yet.</p>
          ) : (
            <div className="grid">
              {myBusinesses.map((business) => (
                <div key={business._id} className="business-card">
                  <h3>
                    <Link to={`/businesses/${business._id}`}>{business.name}</Link>
                  </h3>
                  <p className="category">{business.category}</p>
                  <p className="rating">
                    Rating: {business.averageRating.toFixed(1)} ⭐ ({business.totalReviews} reviews)
                  </p>
                  <Link 
                    to={`/businesses/${business._id}`} 
                    className="btn btn-primary"
                    style={{ marginTop: '10px', display: 'inline-block' }}
                  >
                    Manage Reviews
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
