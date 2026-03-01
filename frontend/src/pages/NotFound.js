import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="empty-state" style={{ paddingTop: 100 }}>
      <div className="icon">🐾</div>
      <h2 style={{ fontSize: '4rem', fontFamily: 'var(--font-display)' }}>404</h2>
      <h3>Page Not Found</h3>
      <p>Looks like this page ran off with a puppy.</p>
      <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={() => navigate('/')}>
        Go Home
      </button>
    </div>
  );
}
