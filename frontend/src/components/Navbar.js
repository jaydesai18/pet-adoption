import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'active' : '';

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand" onClick={() => navigate('/')}>
          <span className="paw">🐾</span>
          <span>PawHome</span>
        </div>

        <div className="navbar-links">
          <button className={`nav-link ${isActive('/')}`} onClick={() => navigate('/')}>Home</button>
          <button className={`nav-link ${isActive('/pets')}`} onClick={() => navigate('/pets')}>Browse Pets</button>

          {!user ? (
            <>
              <button className="nav-btn outline" onClick={() => navigate('/login')}>Login</button>
              <button className="nav-btn filled" onClick={() => navigate('/register')}>Register</button>
            </>
          ) : (
            <div className="nav-user">
              {isAdmin && (
                <button className={`nav-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
                  onClick={() => navigate('/admin')}>
                  Admin
                </button>
              )}
              <button className={`nav-link ${isActive('/dashboard')}`} onClick={() => navigate('/dashboard')}>
                My Applications
              </button>
              <span className="nav-user-name">
                👤 {user.name}
                {isAdmin && <span className="badge-admin">ADMIN</span>}
              </span>
              <button className="nav-btn outline" onClick={handleLogout}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
