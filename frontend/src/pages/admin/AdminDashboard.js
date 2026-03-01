import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminStats } from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats().then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const BASE_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || '';

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">
        <h1 style={{ marginBottom: 8, fontFamily: 'var(--font-display)' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>Overview of your pet adoption system</p>

        {loading ? (
          <div className="text-center" style={{ padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : (
          <>
            {/* Stats */}
            <div className="admin-stats-grid">
              <div className="admin-stat"><div className="num">{data?.stats.pets.total}</div><div className="label">Total Pets</div></div>
              <div className="admin-stat"><div className="num" style={{ color: 'var(--success)' }}>{data?.stats.pets.available}</div><div className="label">Available</div></div>
              <div className="admin-stat"><div className="num" style={{ color: 'var(--warning)' }}>{data?.stats.pets.pending}</div><div className="label">Pending</div></div>
              <div className="admin-stat"><div className="num" style={{ color: 'var(--text-muted)' }}>{data?.stats.pets.adopted}</div><div className="label">Adopted</div></div>
              <div className="admin-stat"><div className="num">{data?.stats.applications.total}</div><div className="label">Total Applications</div></div>
              <div className="admin-stat"><div className="num" style={{ color: 'var(--primary)' }}>{data?.stats.applications.pending}</div><div className="label">Pending Review</div></div>
              <div className="admin-stat"><div className="num" style={{ color: 'var(--success)' }}>{data?.stats.applications.approved}</div><div className="label">Approved</div></div>
              <div className="admin-stat"><div className="num">{data?.stats.users.total}</div><div className="label">Registered Users</div></div>
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
              <button className="btn btn-primary" onClick={() => navigate('/admin/pets/new')}>+ Add New Pet</button>
              <button className="btn btn-outline" onClick={() => navigate('/admin/applications')}>
                Review Applications {data?.stats.applications.pending > 0 && `(${data.stats.applications.pending})`}
              </button>
            </div>

            {/* Recent Applications */}
            <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Recent Applications</h2>
            {data?.recentApplications.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No applications yet.</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr><th>Pet</th><th>Applicant</th><th>Status</th><th>Date</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {data?.recentApplications.map((app) => {
                    const imgSrc = app.pet?.photo && !app.pet.photo.startsWith('/uploads')
                      ? app.pet.photo : app.pet?.photo ? `${BASE_URL}${app.pet.photo}` : null;
                    return (
                      <tr key={app._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div className="table-pet-img">
                              {imgSrc ? <img src={imgSrc} alt={app.pet?.name} onError={(e) => { e.target.style.display = 'none'; }} /> : '🐾'}
                            </div>
                            {app.pet?.name}
                          </div>
                        </td>
                        <td>{app.applicant?.name}<br /><small style={{ color: 'var(--text-muted)' }}>{app.applicant?.email}</small></td>
                        <td><span className={`status-badge status-${app.status}`}>{app.status}</span></td>
                        <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                        <td><button className="btn btn-outline btn-sm" onClick={() => navigate('/admin/applications')}>Review</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  );
}
