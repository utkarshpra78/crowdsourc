import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const AdminRegister = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    adminKey: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('Admin registration is disabled. Admin credentials are configured in server environment variables.');
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
        <h2>Admin Registration</h2>
        <div className="alert alert-error" style={{ marginBottom: '20px', padding: '15px', fontSize: '14px' }}>
          <strong>Note:</strong> Admin registration is disabled. Admin access is controlled via environment variables.
          <br />
          Please contact the system administrator for admin credentials.
        </div>
        <p style={{ color: '#666', marginBottom: '20px', fontSize: '14px' }}>
          Admin accounts are configured in the server environment variables. Use the admin login page instead.
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              minLength={3}
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </div>
          <div className="form-group">
            <label>Admin Registration Key</label>
            <input
              type="password"
              name="adminKey"
              value={formData.adminKey}
              onChange={handleChange}
              required
              placeholder="Enter admin registration key"
            />
            <small style={{ color: '#666', fontSize: '12px' }}>
              Contact system administrator for the registration key
            </small>
          </div>
          <button type="submit" className="btn btn-primary" disabled={true}>
            Registration Disabled
          </button>
        </form>
        <p style={{ marginTop: '20px', textAlign: 'center' }}>
          <Link to="/admin-login">Admin Login</Link> | <Link to="/register">User Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default AdminRegister;
