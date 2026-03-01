import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPet, submitApplication } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const speciesEmoji = { Dog: '🐶', Cat: '🐱', Bird: '🐦', Rabbit: '🐰', Fish: '🐟', Reptile: '🦎', Other: '🐾' };

export default function PetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    message: '', homeType: 'House', hasYard: false, otherPets: '', experience: 'None'
  });

  useEffect(() => {
    getPet(id).then((res) => setPet(res.data.pet))
      .catch(() => navigate('/pets'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to apply'); navigate('/login'); return; }
    setSubmitting(true);
    try {
      await submitApplication({ petId: id, ...form });
      toast.success('Application submitted! 🎉');
      setShowModal(false);
      setPet((prev) => ({ ...prev, status: 'pending' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!pet) return null;

  const emoji = speciesEmoji[pet.species] || '🐾';
  const imgSrc = pet.photo && !pet.photo.startsWith('/uploads') ? pet.photo
    : pet.photo ? `${process.env.REACT_APP_API_URL?.replace('/api', '') || ''}${pet.photo}` : null;

  return (
    <div className="container">
      <div className="pet-detail-grid">
        {/* Image */}
        <div>
          <div className="pet-detail-img">
            {imgSrc ? <img src={imgSrc} alt={pet.name} onError={(e) => { e.target.style.display = 'none'; }} />
              : <span>{emoji}</span>}
          </div>
        </div>

        {/* Info */}
        <div className="pet-detail-info">
          <div className="flex items-center gap-3 mb-4" style={{ marginBottom: 12 }}>
            <span className={`status-badge status-${pet.status}`} style={{ fontSize: '0.85rem' }}>{pet.status}</span>
          </div>
          <h1>{pet.name}</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 6, marginBottom: 20 }}>{pet.species} · {pet.breed}</p>

          <div className="pet-info-grid">
            <div className="pet-info-item"><div className="label">Age</div><div className="value">{pet.age} {pet.ageUnit || 'years'}</div></div>
            <div className="pet-info-item"><div className="label">Gender</div><div className="value">{pet.gender}</div></div>
            {pet.color && <div className="pet-info-item"><div className="label">Color</div><div className="value">{pet.color}</div></div>}
            {pet.weight && <div className="pet-info-item"><div className="label">Weight</div><div className="value">{pet.weight} kg</div></div>}
            <div className="pet-info-item"><div className="label">Vaccinated</div><div className="value">{pet.vaccinated ? '✅ Yes' : '❌ No'}</div></div>
            <div className="pet-info-item"><div className="label">Neutered</div><div className="value">{pet.neutered ? '✅ Yes' : '❌ No'}</div></div>
          </div>

          <div style={{ margin: '20px 0' }}>
            <h3 style={{ marginBottom: 8 }}>About {pet.name}</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>{pet.description}</p>
          </div>

          {pet.status === 'available' ? (
            <button className="btn btn-primary w-full" style={{ marginTop: 8 }}
              onClick={() => user ? setShowModal(true) : navigate('/login')}>
              🐾 Apply to Adopt {pet.name}
            </button>
          ) : (
            <div className="alert alert-info">
              {pet.status === 'pending' ? '⏳ This pet has a pending application.' : '✅ This pet has been adopted.'}
            </div>
          )}

          <button className="btn btn-outline w-full" style={{ marginTop: 12 }} onClick={() => navigate('/pets')}>
            ← Back to Pets
          </button>
        </div>
      </div>

      {/* Application Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>Apply for {pet.name}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleApply}>
              <div className="form-group">
                <label className="form-label">Why do you want to adopt {pet.name}? *</label>
                <textarea className="form-control" rows={4} required
                  placeholder={`Tell us why ${pet.name} would be a great fit for your home...`}
                  value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Home Type *</label>
                  <select className="form-control" value={form.homeType} onChange={(e) => setForm({ ...form, homeType: e.target.value })}>
                    {['House', 'Apartment', 'Condo', 'Other'].map((h) => <option key={h}>{h}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Experience with Pets *</label>
                  <select className="form-control" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })}>
                    {['None', 'Some', 'Experienced'].map((e) => <option key={e}>{e}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Other Pets at Home</label>
                <input className="form-control" placeholder="e.g. 1 dog, 2 cats (or leave blank)"
                  value={form.otherPets} onChange={(e) => setForm({ ...form, otherPets: e.target.value })} />
              </div>
              <div className="form-group">
                <div className="checkbox-group">
                  <input type="checkbox" id="hasYard" checked={form.hasYard}
                    onChange={(e) => setForm({ ...form, hasYard: e.target.checked })} />
                  <label htmlFor="hasYard" className="form-label" style={{ margin: 0 }}>I have a yard / outdoor space</label>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
                  {submitting ? 'Submitting...' : '🐾 Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
