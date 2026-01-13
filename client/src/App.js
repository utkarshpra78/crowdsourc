import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import AdminRegister from './pages/AdminRegister';
import BusinessList from './pages/BusinessList';
import BusinessDetail from './pages/BusinessDetail';
import ReviewForm from './pages/ReviewForm';
import AdminDashboard from './pages/AdminDashboard';
import MyReviews from './pages/MyReviews';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="/admin-register" element={<AdminRegister />} />
              <Route path="/businesses" element={<BusinessList />} />
              <Route path="/businesses/:id" element={<BusinessDetail />} />
              <Route path="/businesses/:id/review" element={<ReviewForm />} />
              <Route path="/my-reviews" element={<MyReviews />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
