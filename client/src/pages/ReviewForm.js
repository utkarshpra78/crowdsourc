import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const ReviewForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [business, setBusiness] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    ratings: {
      quality: 5,
      service: 5,
      value: 5
    }
  });
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchBusiness();
  }, [id, isAuthenticated, navigate]);

  const fetchBusiness = async () => {
    try {
      const response = await axios.get(`/api/businesses/${id}`);
      setBusiness(response.data.business);
    } catch (error) {
      console.error('Error fetching business:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('rating-')) {
      const ratingType = name.split('-')[1];
      setFormData({
        ...formData,
        ratings: {
          ...formData.ratings,
          [ratingType]: parseInt(value)
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + photos.length > 5) {
      setError('Maximum 5 photos allowed');
      return;
    }
    setPhotos([...photos, ...files]);
    setError('');
  };

  const removePhoto = (index) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('business', id);
      formDataToSend.append('title', formData.title);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('ratings[quality]', formData.ratings.quality);
      formDataToSend.append('ratings[service]', formData.ratings.service);
      formDataToSend.append('ratings[value]', formData.ratings.value);

      photos.forEach((photo) => {
        formDataToSend.append('photos', photo);
      });

      await axios.post('/api/reviews', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Navigate back with state to show success message
      navigate(`/businesses/${id}`, { 
        replace: true,
        state: { reviewSubmitted: true }
      });
    } catch (error) {
      console.error('Review submission error:', error);
      if (error.response?.data?.errors) {
        setError(error.response.data.errors.map(e => e.msg).join(', '));
      } else if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Failed to submit review. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!business) {
    return <div className="container"><p>Loading...</p></div>;
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2>Write a Review for {business.name}</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Give your review a title"
            />
          </div>

          <div className="form-group">
            <label>Content</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              placeholder="Share your experience..."
              rows="6"
            />
          </div>

          <div className="form-group">
            <label>Quality Rating</label>
            <select
              name="rating-quality"
              value={formData.ratings.quality}
              onChange={handleChange}
              required
            >
              {[1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>{num} ⭐</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Service Rating</label>
            <select
              name="rating-service"
              value={formData.ratings.service}
              onChange={handleChange}
              required
            >
              {[1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>{num} ⭐</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Value Rating</label>
            <select
              name="rating-value"
              value={formData.ratings.value}
              onChange={handleChange}
              required
            >
              {[1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>{num} ⭐</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Photos (up to 5)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoChange}
            />
            {photos.length > 0 && (
              <div className="photo-preview">
                {photos.map((photo, index) => (
                  <div key={index} className="photo-item">
                    <img
                      src={URL.createObjectURL(photo)}
                      alt={`Preview ${index + 1}`}
                      style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '5px' }}
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="btn btn-danger"
                      style={{ marginTop: '5px', fontSize: '12px', padding: '5px 10px' }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReviewForm;
