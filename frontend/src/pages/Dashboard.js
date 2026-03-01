import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyApplications } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const statusIcon = { pending: '⏳', approved: '✅', rejected: '❌' };

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyApplications().then((res) => setApplications(res.data.applications))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const BASE_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || '';

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>My Dashboard 🐾</h1>
        <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.name}! Track your adoption applications here.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16, marginBottom: 36 }}>
        {[
          { label: 'Total Applied', val: applications.length, icon: '📋' },
          { label: 'Pending', val: applications.filter((a) => a.status === 'pending').length, icon: '⏳' },
          { label: 'Approved', val: applications.filter((a) => a.status === 'approved').length, icon: '✅' },
          { label: 'Rejected', val: applications.filter((a) => a.status === 'rejected').length, icon: '❌' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{s.icon}</div>
            <div className="stat-num" style={{ fontSize: '1.8rem' }}>{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: '1.4rem' }}>My Applications</h2>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/pets')}>+ Apply for a Pet</button>
      </div>

      {loading ? (
        <div className="text-center" style={{ padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : applications.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🐾</div>
          <h3>No Applications Yet</h3>
          <p>Browse our pets and apply to adopt your new best friend!</p>
          <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/pets')}>
            Browse Pets
          </button>
        </div>
      ) : (
        applications.map((app) => {
          const pet = app.pet;
          const imgSrc = pet?.photo && !pet.photo.startsWith('/uploads') ? pet.photo
            : pet?.photo ? `${BASE_URL}${pet.photo}` : null;
          return (
            <div key={app._id} className="application-card">
              <div className="application-pet-img">
                {imgSrc ? <img src={imgSrc} alt={pet.name} onError={(e) => { e.target.style.display = 'none'; }} />
                  : <span>🐾</span>}
              </div>
              <div className="application-info">
                <div className="flex items-center gap-3" style={{ marginBottom: 4 }}>
                  <h3>{pet?.name || 'Unknown Pet'}</h3>
                  <span className={`status-badge status-${app.status}`}>{statusIcon[app.status]} {app.status}</span>
                </div>
                <p className="application-meta">
                  {pet?.species} · {pet?.breed} · Applied on {new Date(app.createdAt).toLocaleDateString()}
                </p>
                {app.adminNote && (
                  <div className={`alert ${app.status === 'approved' ? 'alert-success' : 'alert-error'}`}
                    style={{ marginTop: 12, marginBottom: 0 }}>
                    <strong>Note from admin:</strong> {app.adminNote}
                  </div>
                )}
              </div>
              <div>
                <button className="btn btn-outline btn-sm" onClick={() => navigate(`/pets/${pet?._id}`)}>
                  View Pet
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
