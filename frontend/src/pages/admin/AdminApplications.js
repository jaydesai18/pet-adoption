import React, { useEffect, useState } from 'react';
import { getAllApplications, reviewApplication } from '../../utils/api';
import AdminSidebar from '../../components/AdminSidebar';
import Pagination from '../../components/Pagination';
import toast from 'react-hot-toast';

const BASE_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || '';

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [reviewForm, setReviewForm] = useState({ status: 'approved', adminNote: '' });
  const [reviewing, setReviewing] = useState(false);

  const fetchApplications = async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await getAllApplications(params);
      setApplications(res.data.applications);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplications(page); }, [page, statusFilter]);

  const handleReview = async () => {
    if (!selected) return;
    setReviewing(true);
    try {
      await reviewApplication(selected._id, reviewForm);
      toast.success(`Application ${reviewForm.status}!`);
      setSelected(null);
      fetchApplications(page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to review');
    } finally {
      setReviewing(false);
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'var(--font-display)' }}>Applications</h1>
          <p style={{ color: 'var(--text-muted)' }}>{total} total applications</p>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {['', 'pending', 'approved', 'rejected'].map((s) => (
            <button key={s} className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => { setStatusFilter(s); setPage(1); }}>
              {s || 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center" style={{ padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📋</div>
            <h3>No applications found</h3>
          </div>
        ) : (
          <>
            <table className="admin-table">
              <thead>
                <tr><th>Pet</th><th>Applicant</th><th>Home Type</th><th>Experience</th><th>Status</th><th>Date</th><th>Action</th></tr>
              </thead>
              <tbody>
                {applications.map((app) => {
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
                      <td>
                        <strong>{app.applicant?.name}</strong><br />
                        <small style={{ color: 'var(--text-muted)' }}>{app.applicant?.email}</small>
                        {app.applicant?.phone && <><br /><small style={{ color: 'var(--text-muted)' }}>{app.applicant.phone}</small></>}
                      </td>
                      <td>{app.homeType}{app.hasYard ? ' + Yard' : ''}</td>
                      <td>{app.experience}</td>
                      <td><span className={`status-badge status-${app.status}`}>{app.status}</span></td>
                      <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-outline btn-sm" onClick={() => {
                          setSelected(app);
                          setReviewForm({ status: 'approved', adminNote: '' });
                        }}>
                          {app.status === 'pending' ? 'Review' : 'Details'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <Pagination page={page} pages={pages} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Review Modal */}
      {selected && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal">
            <div className="modal-header">
              <h2>Application Details</h2>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>

            <div style={{ background: 'var(--bg)', borderRadius: 'var(--radius)', padding: 16, marginBottom: 20 }}>
              <h3 style={{ marginBottom: 8 }}>🐾 {selected.pet?.name} ({selected.pet?.species} · {selected.pet?.breed})</h3>
              <p><strong>Applicant:</strong> {selected.applicant?.name} ({selected.applicant?.email})</p>
              {selected.applicant?.phone && <p><strong>Phone:</strong> {selected.applicant.phone}</p>}
              <p style={{ marginTop: 8 }}><strong>Home Type:</strong> {selected.homeType} {selected.hasYard ? '· Has Yard' : ''}</p>
              <p><strong>Experience:</strong> {selected.experience}</p>
              {selected.otherPets && <p><strong>Other Pets:</strong> {selected.otherPets}</p>}
              <div style={{ marginTop: 12, padding: '12px', background: 'white', borderRadius: 8, border: '1px solid var(--border)' }}>
                <strong>Message from applicant:</strong>
                <p style={{ marginTop: 6, color: 'var(--text-muted)' }}>{selected.message}</p>
              </div>
            </div>

            {selected.status === 'pending' ? (
              <>
                <div className="form-group">
                  <label className="form-label">Decision</label>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button className={`btn btn-sm ${reviewForm.status === 'approved' ? 'btn-success' : 'btn-outline'}`}
                      onClick={() => setReviewForm({ ...reviewForm, status: 'approved' })}>
                      ✅ Approve
                    </button>
                    <button className={`btn btn-sm ${reviewForm.status === 'rejected' ? 'btn-danger' : 'btn-outline'}`}
                      onClick={() => setReviewForm({ ...reviewForm, status: 'rejected' })}>
                      ❌ Reject
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Note to Applicant (optional)</label>
                  <textarea className="form-control" rows={3} placeholder="e.g. Congratulations! Please contact us to arrange..."
                    value={reviewForm.adminNote} onChange={(e) => setReviewForm({ ...reviewForm, adminNote: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="btn btn-outline" onClick={() => setSelected(null)}>Cancel</button>
                  <button className={`btn w-full ${reviewForm.status === 'approved' ? 'btn-success' : 'btn-danger'}`}
                    onClick={handleReview} disabled={reviewing}>
                    {reviewing ? 'Submitting...' : `Confirm ${reviewForm.status === 'approved' ? 'Approval' : 'Rejection'}`}
                  </button>
                </div>
              </>
            ) : (
              <div className={`alert ${selected.status === 'approved' ? 'alert-success' : 'alert-error'}`}>
                <strong>{selected.status === 'approved' ? '✅ Approved' : '❌ Rejected'}</strong>
                {selected.adminNote && <p style={{ marginTop: 6 }}>{selected.adminNote}</p>}
                <p style={{ marginTop: 4, fontSize: '0.85rem', opacity: 0.8 }}>
                  Reviewed on {new Date(selected.reviewedAt).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
